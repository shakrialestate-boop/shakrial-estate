/** Reads and writes dotted paths like "owner.name". */
export const getPath = (obj, path) => path.split('.').reduce((value, key) => value?.[key], obj);

export function setPath(obj, path, value) {
  const [key, ...rest] = path.split('.');
  return { ...obj, [key]: rest.length ? setPath(obj?.[key] ?? {}, rest.join('.'), value) : value };
}

export function emptyValue(field) {
  if ('default' in field) return field.default;
  if (['list', 'images', 'objectList'].includes(field.type)) return [];
  if (['image', 'file'].includes(field.type)) return null;
  if (field.type === 'checkbox') return false;
  return '';
}

export function initialValues(fields, source = {}) {
  return fields.reduce((values, field) => {
    const current = getPath(source, field.name);
    const value = current === undefined || current === null ? emptyValue(field) : current;
    return setPath(values, field.name, field.type === 'number' && value === null ? '' : value);
  }, {});
}

/** Server issues by field name: "offices.0.mapUrl" belongs to "offices". */
export function issuesFor(issues, name) {
  return issues.filter((i) => i.path === name || i.path.startsWith(`${name}.`)).map((i) => i.message);
}
