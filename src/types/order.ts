export type FileKind = "pdf" | "docx" | "ppt" | "image";

export type ColorMode = "bw" | "color";
export type Sides = "single" | "double";
export type PaperSize = "A4" | "A3";
export type Binding = "none" | "staple" | "spiral" | "hard";
export type PhotoSize = "passport" | "4x6" | "5x7" | "A4";
export type PhotoFinish = "glossy" | "matte";

export interface DocumentPrintOptions {
  type: "document";
  colorMode: ColorMode;
  sides: Sides;
  paperSize: PaperSize;
  copies: number;
  /** Empty string = all pages. Otherwise e.g. "1-5, 8, 10-12". */
  pageRange: string;
  binding: Binding;
  /** Optional Word / PDF file editing service (+₹20). */
  editing?: boolean;
}

export interface PhotoPrintOptions {
  type: "photo";
  photoSize: PhotoSize;
  finish: PhotoFinish;
  copies: number;
}

export type PrintOptions = DocumentPrintOptions | PhotoPrintOptions;

export type UploadStatus = "reading" | "ready" | "error";

export interface UploadedFile {
  id: string;
  file: File;
  name: string;
  size: number;
  kind: FileKind;
  status: UploadStatus;
  /** 0–100 progress of reading/uploading */
  progress: number;
  error?: string;
  /** Known page count (PDF/images). null when it must be entered manually (DOCX/PPT). */
  pageCount: number | null;
  /** True when pageCount was entered by the user rather than detected. */
  pageCountManual?: boolean;
  /** Object URL for image preview or rendered first PDF page (data URL). */
  previewUrl?: string;
  options: PrintOptions;
  /** Set once uploaded to remote storage (Supabase). */
  storagePath?: string;
}

export interface DeliveryAddress {
  fullName: string;
  phone: string;
  addressLine: string;
  landmark?: string;
  locationType: "college" | "hostel" | "home" | "other";
  pincode: string;
  instructions?: string;
  lat: number;
  lng: number;
}

export type PaymentMethod = "upi" | "card" | "netbanking" | "cod";

export type OrderStatus =
  | "placed"
  | "accepted"
  | "printing"
  | "printed"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface OrderRecord {
  id: string;
  createdAt: string;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  items: { name: string; kind: FileKind; pages: number; options: PrintOptions; price: number; fileUrl?: string }[];
  address: DeliveryAddress;
  paymentMethod: PaymentMethod;
  paymentStatus: "pending" | "paid" | "cod";
  total: number;
  estimatedDelivery?: string;
  /** True when stored locally because no backend is configured. */
  demo: boolean;
}
