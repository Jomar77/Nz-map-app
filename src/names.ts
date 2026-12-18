// Stats NZ names end in "City" or "District"; the map shows the place name alone.
export const shortName = (name: string) => name.replace(/ (City|District)$/, '');
