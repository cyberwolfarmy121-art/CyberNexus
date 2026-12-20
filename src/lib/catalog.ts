export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  badge?: string;
};

export const products: Product[] = [
  { id: "esp32-s3-lab", name: "ESP32-S3 Development Board", category: "ESP32 Development Boards", price: 2499, description: "Dual-core IoT development board for secure connected-lab projects.", badge: "Best seller" },
  { id: "pi-pro-hat", name: "Raspberry Pi Pro I/O HAT", category: "Raspberry Pi Accessories", price: 1899, description: "Protected GPIO interface expansion for Raspberry Pi projects.", badge: "New" },
  { id: "network-lab-kit", name: "Secure Networking Lab Kit", category: "Educational Cybersecurity Kits", price: 4999, description: "Authorized network fundamentals kit for defensive lab exercises." },
  { id: "logic-analyzer", name: "USB Logic Analyzer", category: "Cybersecurity Hardware", price: 3299, description: "Portable protocol analysis tool for embedded development." },
  { id: "esp32-wifi-kit", name: "ESP32 Wi-Fi Lab Kit", category: "Wi-Fi and Networking Tools", price: 2799, description: "Learning kit for wireless networking and defensive firmware labs." },
  { id: "arduino-starter", name: "Arduino Electronics Starter", category: "Arduino and Electronics", price: 2199, description: "General-purpose electronics kit for education and prototyping." },
];

export const featuredProducts = products.slice(0, 3);

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
