export function parseNumericValue(value: string): number {
  if (value === 'N/A' || !value) {
    return 0;
  }
  
  const parsed = parseFloat(value);
  return isNaN(parsed) ? 0 : parsed;
}

export function isCityMatch(locationName: string, searchName: string): boolean {
  const normalizedLocation = locationName.toLowerCase().trim();
  const normalizedSearch = searchName.toLowerCase().trim();
  
  return normalizedLocation.includes(normalizedSearch) || normalizedSearch.includes(normalizedLocation);
}

export function getFirstElementValue(elementValue: Record<string, string>): string {
  const firstValue = Object.values(elementValue)[0];
  return firstValue || 'N/A';
}

export function parseCoordinate(coordinate: string): number {
  const parsed = parseFloat(coordinate);
  if (isNaN(parsed)) {
    throw new Error(`Invalid coordinate: ${coordinate}`);
  }
  return parsed;
}
