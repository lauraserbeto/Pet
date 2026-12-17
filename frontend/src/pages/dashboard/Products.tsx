import { useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { RequiredMark, RequiredNote } from "../../components/ui/form-field";
import { MoneyInput } from "../../components/ui/money-input";
import { Textarea } from "../../components/ui/textarea";
import { formatMoney, parseMoney } from "../../lib/utils/masks";
import { Label } from "../../components/ui/label";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "../../components/ui/dialog";
import { Plus, Package, DollarSign, AlertCircle, Trash2, Edit2, Loader2, UploadCloud, Image as ImageIcon, FileDown } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { HamsterLoader } from "../../components/ui/HamsterLoader";
import { acceptAttribute, readFileAsDataUrl, validateImageFile } from "../../lib/utils/imageUpload";
import {
  FilterSelect,
  ListCard,
  ListCell,
  ListMessage,
  ListRow,
  ListTable,
  SearchField,
} from "../../components/dashboard/ListCard";
import { ListPagination } from "../../components/dashboard/ListPagination";
import { PageHeader } from "../../components/dashboard/PageHeader";
import { StatCard } from "../../components/dashboard/StatCard";
import { ProductThumb } from "../../components/orders/ProductThumb";
import { usePagedList } from "../../lib/hooks/usePagedList";
import { describeDeleteProductError, isProductGoneError, productService, Product, CreateProductDTO } from "../../lib/services/productService";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";

const LOW_STOCK = 5;
const COLUMNS = [
  { label: "Produto" },
  { label: "Categoria" },
  { label: "Pet" },
  { label: "Estoque" },
  { label: "Preço", right: true },
  { label: "Ações", right: true },
];

export function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [options, setOptions] = useState<{categories: string[], petTypes: string[]}>({ categories: [], petTypes: [] });
  const [isLoading, setIsLoading] = useState(true);
  // Falha ao carregar o catálogo não pode virar "lista vazia": o lojista
  // concluiria que perdeu os produtos (auditoria visual G10).
  const [loadError, setLoadError] = useState(false);
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPetType, setSelectedPetType] = useState("all");
  const [selectedStock, setSelectedStock] = useState("all");
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  // Exclusão: o produto alvo abre o diálogo; null = diálogo fechado.
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialFormState: CreateProductDTO = {
    name: "",
    category: "",
    pet_type: "",
    description: "",
    sku: "",
    stock_quantity: 0,
    price: "",
    image_url: ""
  };

  const [formData, setFormData] = useState<CreateProductDTO>(initialFormState);
  const [priceInput, setPriceInput] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    setLoadError(false);
    const [productsResult, optionsResult] = await Promise.allSettled([
      productService.fetchProducts(),
      productService.fetchOptions(),
    ]);
    if (productsResult.status === "fulfilled") {
      setProducts(productsResult.value);
    } else {
      setLoadError(true);
    }
    if (optionsResult.status === "fulfilled") {
      setOptions(optionsResult.value);
    } else {
      toast.error("Não foi possível carregar as categorias e os tipos de pet.");
    }
    setIsLoading(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  const handleDropzoneClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Tipo e tamanho conferidos antes de converter (E-03): a API recusa acima de 2 MB.
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const error = validateImageFile(file);
    if (error) {
      toast.error(error);
      return;
    }

    const base64String = await readFileAsDataUrl(file);
    setFormData(prev => ({
      ...prev,
      image_url: base64String
    }));
  };

  const openNewProductModal = () => {
    setEditingProductId(null);
    setFormData(initialFormState);
    setPriceInput("");
    setIsModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProductId(product.id);
    setFormData({
      name: product.name,
      category: product.category,
      pet_type: product.pet_type || "",
      description: product.description || "",
      sku: product.sku || "",
      stock_quantity: product.stock_quantity,
      price: product.price,
      image_url: product.image_url || ""
    });
    setPriceInput(formatMoney(product.price));
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Categoria e Tipo de Pet usam o Select do design system (não é <select> nativo),
    // então a obrigatoriedade é validada aqui, no lugar do atributo `required`.
    if (!formData.category || !formData.pet_type) {
      toast.error("Selecione a categoria e o tipo de pet.");
      return;
    }
    if (parseMoney(priceInput) <= 0) {
      toast.error("Informe um preço maior que zero.");
      return;
    }

    try {
      setIsSubmitLoading(true);
      
      const payload = { ...formData, price: parseMoney(priceInput) };

      if (editingProductId) {
        const updatedProduct = await productService.updateProduct(editingProductId, payload);
        setProducts(prev => prev.map(p => p.id === editingProductId ? updatedProduct : p));
        toast.success("Produto atualizado com sucesso!");
      } else {
        const newProduct = await productService.createProduct(payload);
        setProducts(prev => [newProduct, ...prev]);
        toast.success("Produto criado com sucesso!");
      }
      setIsModalOpen(false);
      setFormData(initialFormState);
    } catch (error: any) {
      toast.error(error.message || "Erro ao salvar produto");
    } finally {
      setIsSubmitLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    const { id, name } = productToDelete;

    setIsDeleting(true);
    try {
      await productService.deleteProduct(id);
      // A remoção acontece só depois do sucesso: exclusão otimista exigiria
      // rollback e deixaria a lista mentindo enquanto a requisição falha.
      setProducts(prev => prev.filter(p => p.id !== id));
      toast.success(`"${name}" foi excluído.`);
      setProductToDelete(null);
    } catch (error) {
      toast.error(describeDeleteProductError(error));
      // 404 = o produto já não existe no servidor; a lista estava desatualizada.
      if (isProductGoneError(error)) {
        setProducts(prev => prev.filter(p => p.id !== id));
        setProductToDelete(null);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const formatCurrency = (value: number | string) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(Number(value));
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    // Título do Documento
    doc.setFontSize(16);
    doc.text("Relatório de Produtos", 14, 20);
    
    // Subtítulo / Informações
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Data de Geração: ${new Date().toLocaleDateString('pt-BR')}`, 14, 28);
    doc.text(`Total de Produtos: ${filteredProducts.length}`, 14, 34);

    // Preparando os dados da tabela
    const tableColumn = ["Produto", "Categoria", "Tipo Pet", "SKU", "Preço", "Estoque"];
    const tableRows = filteredProducts.map(product => [
      product.name,
      product.category,
      product.pet_type || "-",
      product.sku || "-",
      formatCurrency(product.price),
      product.stock_quantity > 0 ? `${product.stock_quantity} un.` : "Esgotado"
    ]);

    // Gerando a tabela
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [54, 153, 210] }, // Cor primária
      alternateRowStyles: { fillColor: [248, 250, 252] } // slate-50
    });

    // Salvando o arquivo
    doc.save("Meus_Produtos.pdf");
  };

  const totalValue = products.reduce(
    (acc, curr) => acc + Number(curr.price) * curr.stock_quantity,
    0
  );
  const lowStockCount = products.filter(p => p.stock_quantity > 0 && p.stock_quantity <= LOW_STOCK).length;
  const outOfStockCount = products.filter(p => p.stock_quantity === 0).length;

  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (p.sku && p.sku.toLowerCase().includes(searchTerm.toLowerCase())) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesCategory = !selectedCategory || selectedCategory === "all" || p.category === selectedCategory;
    const matchesPetType = !selectedPetType || selectedPetType === "all" || p.pet_type === selectedPetType;
    
    const matchesStock =
      selectedStock === "all" ||
      (selectedStock === "out"
        ? p.stock_quantity === 0
        : p.stock_quantity > 0 && p.stock_quantity <= LOW_STOCK);

    return matchesSearch && matchesCategory && matchesPetType && matchesStock;
  });
  const paged = usePagedList(
    filteredProducts,
    [searchTerm, selectedCategory, selectedPetType, selectedStock].join("|")
  );
  const hasFilters =
    !!searchTerm || [selectedCategory, selectedPetType, selectedStock].some((v) => v !== "all");
  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setSelectedPetType("all");
    setSelectedStock("all");
  };

  return (
    <div className="min-w-0 space-y-6 pb-8">
      <PageHeader
        title="Meus Produtos"
        description="Gerencie seu estoque e catálogo de produtos."
        actions={
          <>
           <Button variant="outline" onClick={handleExportPDF} disabled={isLoading || loadError} className="hidden sm:flex hover:bg-slate-50">
            <FileDown className="mr-2 h-4 w-4" /> Exportar PDF
           </Button>
           
           <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <Button onClick={openNewProductModal}>
              <Plus className="mr-2 h-4 w-4" /> Novo Produto
            </Button>
            <DialogContent className="sm:max-w-[550px] overflow-y-auto max-h-[90vh]">
              <DialogHeader>
                <DialogTitle>{editingProductId ? "Editar Produto" : "Cadastrar Novo Produto"}</DialogTitle>
                <DialogDescription>
                  {editingProductId ? "Altere as informações do produto selecionado." : "Preencha os dados do produto para adicioná-lo ao catálogo."}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-5 py-4">
                <RequiredNote />
                
                {/* Upload Imagem Dropzone */}
                <div className="space-y-2">
                  <Label>Imagem do Produto</Label>
                  <div 
                    onClick={handleDropzoneClick}
                    className="border-2 border-dashed border-slate-200 hover:border-[#3699D2] hover:bg-slate-50 transition-colors rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer group"
                  >
                    {formData.image_url ? (
                      <div className="relative w-full h-32 md:h-40 rounded-lg overflow-hidden group-hover:opacity-90 transition-opacity">
                         <img src={formData.image_url} alt="Preview" className="w-full h-full object-contain" />
                         <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                           <span className="text-white font-medium text-sm flex items-center"><UploadCloud className="mr-2 w-4 h-4" /> Trocar imagem</span>
                         </div>
                      </div>
                    ) : (
                      <>
                        <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                          <ImageIcon className="text-[#3699D2] h-6 w-6" />
                        </div>
                        <p className="text-sm font-medium text-slate-700">Clique para selecionar uma imagem</p>
                        <p className="text-xs text-slate-500 mt-1">PNG, JPG ou WEBP (Max. 2MB)</p>
                      </>
                    )}
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept={acceptAttribute()} 
                      onChange={handleFileChange} 
                      aria-label="Imagem do produto"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">Nome do Produto<RequiredMark /></Label>
                  <Input id="name" name="name" required value={formData.name} onChange={handleInputChange} placeholder="Ex: Ração Golden 15kg" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 flex flex-col">
                    <Label htmlFor="category">Categoria<RequiredMark /></Label>
                    <Select
                      value={formData.category || undefined}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                    >
                      <SelectTrigger id="category" className="w-full">
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        {options.categories.map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 flex flex-col">
                    <Label htmlFor="pet_type">Tipo de Pet<RequiredMark /></Label>
                    <Select
                      value={formData.pet_type || undefined}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, pet_type: value }))}
                    >
                      <SelectTrigger id="pet_type" className="w-full">
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        {options.petTypes.map(pt => (
                          <SelectItem key={pt} value={pt}>{pt}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid items-center grid-cols-3 gap-4">
                  <div className="space-y-2 col-span-1">
                    <Label htmlFor="sku">SKU</Label>
                    <Input id="sku" name="sku" value={formData.sku} onChange={handleInputChange} placeholder="Ex: R-001" />
                  </div>
                  <div className="space-y-2 col-span-1">
                    <Label htmlFor="price">Preço Venda<RequiredMark /></Label>
                    <MoneyInput
                      id="price"
                      name="price"
                      required
                      value={priceInput}
                      onValueChange={setPriceInput}
                    />
                  </div>
                  <div className="space-y-2 col-span-1">
                    <Label htmlFor="stock_quantity">Qtd. Estoque<RequiredMark /></Label>
                    <Input id="stock_quantity" name="stock_quantity" type="number" min="0" required value={formData.stock_quantity} onChange={handleInputChange} />
                  </div>
                </div>

                <div className="space-y-2 flex flex-col">
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea 
                    id="description" 
                    name="description" 
                    rows={4}
                    value={formData.description} 
                    onChange={handleInputChange} 
                    placeholder="Descreva os detalhes do produto, tamanho, indicação, etc." 
                    className="resize-none"
                  />
                </div>

                <DialogFooter className="mt-6 pt-4 border-t border-slate-100">
                  <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                  <Button type="submit" disabled={isSubmitLoading}>
                    {isSubmitLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {editingProductId ? "Salvar Alterações" : "Cadastrar Produto"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Precisam de reposição"
          value={loadError ? "—" : lowStockCount + outOfStockCount}
          icon={AlertCircle}
          tone="action"
          hint={
            loadError
              ? undefined
              : `${outOfStockCount} ${outOfStockCount === 1 ? "esgotado" : "esgotados"} e ${lowStockCount} com até ${LOW_STOCK} unidades.`
          }
        />
        <StatCard
          title="Produtos cadastrados"
          value={loadError ? "—" : products.length}
          icon={Package}
          hint="No seu catálogo."
        />
        <StatCard
          title="Valor em estoque"
          value={loadError || isLoading ? "—" : formatCurrency(totalValue)}
          icon={DollarSign}
          hint="Preço vezes quantidade de cada produto."
        />
      </div>

      <ListCard
        title="Lista de produtos"
        search={
          <SearchField
            label="Buscar produtos"
            placeholder="Buscar por nome, SKU ou categoria"
            value={searchTerm}
            onChange={setSearchTerm}
            className="xl:w-80"
          />
        }
        filters={
          <>
            <FilterSelect
              label="Filtrar por estoque"
              value={selectedStock}
              onChange={setSelectedStock}
              options={[
                ["all", "Todo o estoque"],
                ["low", "Estoque baixo"],
                ["out", "Esgotados"],
              ]}
            />
            <FilterSelect
              label="Filtrar por categoria"
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={[
                ["all", "Todas as categorias"],
                ...options.categories.map((item): [string, string] => [item, item]),
              ]}
            />
            <FilterSelect
              label="Filtrar por tipo de pet"
              value={selectedPetType}
              onChange={setSelectedPetType}
              options={[
                ["all", "Todos os pets"],
                ...options.petTypes.map((item): [string, string] => [item, item]),
              ]}
            />
          </>
        }
      >
        {isLoading ? (
          <HamsterLoader size="sm" message="Carregando catálogo de produtos..." />
        ) : loadError ? (
          <ListMessage alert>
            <AlertCircle className="h-10 w-10 text-red-600" aria-hidden="true" />
            <h3 className="text-lg font-bold text-slate-900">
              Não foi possível carregar seus produtos
            </h3>
            <p className="max-w-sm text-sm">
              Seu catálogo não foi alterado. Verifique a conexão e tente novamente.
            </p>
            <Button className="mt-2" onClick={() => void fetchData()}>
              Tentar novamente
            </Button>
          </ListMessage>
        ) : filteredProducts.length === 0 ? (
          <ListMessage>
            <Package className="h-10 w-10 text-[var(--color-secondary-700)]" aria-hidden="true" />
            <h3 className="text-lg font-bold text-slate-900">
              {products.length === 0 ? "Você ainda não tem produtos" : "Nenhum produto encontrado"}
            </h3>
            <p className="max-w-sm text-sm">
              {products.length === 0
                ? "Cadastre o primeiro produto para que ele apareça no Shopping."
                : "Nenhum produto corresponde à busca ou aos filtros atuais."}
            </p>
            {products.length === 0 ? (
              <Button className="mt-2" onClick={openNewProductModal} variant="outline">
                <Plus className="mr-2 h-4 w-4" /> Cadastrar Primeiro Produto
              </Button>
            ) : (
              hasFilters && (
                <Button className="mt-2" onClick={clearFilters} variant="outline">
                  Limpar busca e filtros
                </Button>
              )
            )}
          </ListMessage>
        ) : (
          <>
            <ListTable columns={COLUMNS}>
              {paged.items.map((product) => (
                <ListRow key={product.id}>
                  <ListCell wide>
                    <div className="flex items-center gap-3 md:w-56">
                      <ProductThumb src={product.image_url} className="size-12 rounded-lg" />
                      <div className="min-w-0">
                        <p className="line-clamp-2 break-words font-bold text-slate-900">
                          {product.name}
                        </p>
                        {product.sku && <p className="text-xs text-slate-600">{product.sku}</p>}
                      </div>
                    </div>
                  </ListCell>
                  <ListCell label="Categoria">{product.category}</ListCell>
                  <ListCell label="Pet">{product.pet_type || "-"}</ListCell>
                  <ListCell label="Estoque">
                    <span className="inline-flex items-center gap-2 whitespace-nowrap font-medium">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full ${
                          product.stock_quantity > LOW_STOCK
                            ? "bg-emerald-500"
                            : product.stock_quantity > 0
                              ? "bg-[var(--color-primary-500)]"
                              : "bg-red-600"
                        }`}
                      />
                      {product.stock_quantity === 0 ? (
                        <span className="text-red-700">Esgotado</span>
                      ) : product.stock_quantity <= LOW_STOCK ? (
                        `${product.stock_quantity === 1 ? "Resta" : "Restam"} ${product.stock_quantity}`
                      ) : (
                        `${product.stock_quantity} un.`
                      )}
                    </span>
                  </ListCell>
                  <ListCell label="Preço" right>
                    <span className="whitespace-nowrap font-bold text-slate-900">
                      {formatCurrency(product.price)}
                    </span>
                  </ListCell>
                  <ListCell right wide>
                    <div className="flex gap-1 md:justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditProductModal(product)}
                        className="text-slate-600 hover:bg-[var(--color-secondary-50)] hover:text-[var(--color-secondary-700)]"
                        title="Editar Produto"
                        aria-label={`Editar ${product.name}`}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setProductToDelete(product)}
                        className="text-slate-600 hover:bg-red-50 hover:text-red-700"
                        title="Excluir Produto"
                        aria-label={`Excluir ${product.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </ListCell>
                </ListRow>
              ))}
            </ListTable>
            <ListPagination {...paged} nouns={["produto", "produtos"]} />
          </>
        )}
      </ListCard>

      {/* Confirmação de exclusão — substitui o window.confirm, que não é
          estilizável, trava a aba e destoa do resto do dashboard. */}
      <Dialog
        open={productToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setProductToDelete(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Excluir produto</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir <strong>{productToDelete?.name}</strong>?
              Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setProductToDelete(null)}
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Excluindo..." : "Excluir produto"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
