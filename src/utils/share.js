export function encodeTrip(trip) {
  return btoa(encodeURIComponent(JSON.stringify(trip)))
}

export function decodeTrip(encoded) {
  return JSON.parse(decodeURIComponent(atob(encoded)))
}
