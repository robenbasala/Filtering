import sanitizeHtml from 'sanitize-html';

const defaultOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat([
    'img', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'div',
  ]),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    img: ['src', 'alt', 'title', 'width', 'height'],
    '*': ['class', 'style'],
  },
  allowedSchemes: ['http', 'https', 'data'],
};

export function sanitizeStoryHtml(html) {
  if (!html) return null;
  return sanitizeHtml(html, defaultOptions);
}
