const { test } = require("node:test");
const assert = require("node:assert/strict");
const { publicAuthorName, withPublicAuthor } = require("../../src/utils/publicAuthor");

test("autor público sai com primeiro nome e inicial do último", () => {
  assert.equal(publicAuthorName("Maria Clara de Souza"), "Maria S.");
  assert.equal(publicAuthorName("  João  "), "João");
  assert.equal(publicAuthorName("Ana álvares"), "Ana Á.");
  assert.equal(publicAuthorName(null), "Tutor");
});

test("a avaliação mantém os demais campos e aceita ausência de autor", () => {
  const review = { id: "r1", rating: 5, author: { id: "u1", full_name: "Maria Souza", avatar_url: null } };
  assert.deepEqual(withPublicAuthor(review), {
    id: "r1",
    rating: 5,
    author: { id: "u1", full_name: "Maria S.", avatar_url: null },
  });
  assert.equal(withPublicAuthor(null), null);
});
