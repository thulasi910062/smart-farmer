export interface AgriculturalLocation {
  id: string;
  name: string;
  state: string;
  lat: number;
  lon: number;
}

export const INDIA_LOCATIONS: AgriculturalLocation[] = [
  { id: 'warangal', name: 'Warangal', state: 'Telangana', lat: 17.9689, lon: 79.5941 },
  { id: 'hyderabad', name: 'Hyderabad / Ranga Reddy', state: 'Telangana', lat: 17.385, lon: 78.4867 },
  { id: 'karimnagar', name: 'Karimnagar', state: 'Telangana', lat: 18.4386, lon: 79.1288 },
  { id: 'nizamabad', name: 'Nizamabad', state: 'Telangana', lat: 18.6725, lon: 78.0941 },
  { id: 'khammam', name: 'Khammam', state: 'Telangana', lat: 17.2473, lon: 80.1514 },
  { id: 'nalgonda', name: 'Nalgonda', state: 'Telangana', lat: 17.0575, lon: 79.2684 },
  { id: 'guntur', name: 'Guntur', state: 'Andhra Pradesh', lat: 16.3067, lon: 80.4365 },
  { id: 'vijayawada', name: 'Vijayawada / NTR', state: 'Andhra Pradesh', lat: 16.5062, lon: 80.648 },
  { id: 'kurnool', name: 'Kurnool', state: 'Andhra Pradesh', lat: 15.8281, lon: 78.0373 },
  { id: 'anantapur', name: 'Anantapur', state: 'Andhra Pradesh', lat: 14.6819, lon: 77.6006 },
  { id: 'visakhapatnam', name: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.6868, lon: 83.2185 },
  { id: 'nashik', name: 'Nashik', state: 'Maharashtra', lat: 19.9975, lon: 73.7898 },
  { id: 'nagpur', name: 'Nagpur', state: 'Maharashtra', lat: 21.1458, lon: 79.0882 },
  { id: 'coimbatore', name: 'Coimbatore', state: 'Tamil Nadu', lat: 11.0168, lon: 76.9558 },
  { id: 'bengaluru', name: 'Bengaluru Rural', state: 'Karnataka', lat: 13.1986, lon: 77.7066 },
  { id: 'indore', name: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lon: 75.8577 },
];
