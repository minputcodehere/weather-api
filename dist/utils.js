"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseNumericValue = parseNumericValue;
exports.isCityMatch = isCityMatch;
exports.getFirstElementValue = getFirstElementValue;
exports.parseCoordinate = parseCoordinate;
function parseNumericValue(value) {
    if (value === 'N/A' || !value) {
        return 0;
    }
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
}
function isCityMatch(locationName, searchName) {
    const normalizedLocation = locationName.toLowerCase().trim();
    const normalizedSearch = searchName.toLowerCase().trim();
    return normalizedLocation.includes(normalizedSearch) || normalizedSearch.includes(normalizedLocation);
}
function getFirstElementValue(elementValue) {
    const firstValue = Object.values(elementValue)[0];
    return firstValue || 'N/A';
}
function parseCoordinate(coordinate) {
    const parsed = parseFloat(coordinate);
    if (isNaN(parsed)) {
        throw new Error(`Invalid coordinate: ${coordinate}`);
    }
    return parsed;
}
