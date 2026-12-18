// Avaliação é pública: o autor aparece com o primeiro nome e a inicial do último.
function publicAuthorName(fullName) {
  const parts = String(fullName ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "Tutor";
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${[...parts.at(-1)][0].toUpperCase()}.`;
}

function withPublicAuthor(review) {
  if (!review?.author) return review;
  return {
    ...review,
    author: {
      ...review.author,
      full_name: publicAuthorName(review.author.full_name),
    },
  };
}

module.exports = { publicAuthorName, withPublicAuthor };
