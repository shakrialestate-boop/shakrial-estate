export const absoluteUrl = (path) => new URL(path, window.location.origin).href;
export const telUrl = (phone) => (phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : null);
/** Only web links are rendered; anything else is treated as empty. */
export const safeUrl = (url) => (/^(https?:\/\/|\/(?!\/))/i.test(url ?? '') ? url : null);
export const propertyPath = (property) => `/properties/${encodeURIComponent(property.ref)}`;
/** Projects have no page of their own: this opens the Projects page showing just that project. */
export const projectPath = (project) => `/projects?project=${encodeURIComponent(project.slug)}`;
