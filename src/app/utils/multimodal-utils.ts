import { toast } from "sonner";

// Define content block types for multimodal support compatible with LangGraph SDK
export type ImageContentBlock = {
  type: "image_url";
  image_url: {
    url: string;
  };
};

export type TextContentBlock = {
  type: "text";
  text: string;
};

export type MultimodalContentBlock = ImageContentBlock | TextContentBlock;

// Returns a Promise of a typed multimodal block for images or PDFs
export async function fileToContentBlock(
  file: File,
): Promise<MultimodalContentBlock> {
  const supportedImageTypes = [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
  ];
  const supportedFileTypes = [...supportedImageTypes, "application/pdf"];

  if (!supportedFileTypes.includes(file.type)) {
    toast.error(
      `Unsupported file type: ${file.type}. Supported types are: ${supportedFileTypes.join(", ")}`,
    );
    return Promise.reject(new Error(`Unsupported file type: ${file.type}`));
  }

  const data = await fileToBase64(file);

  if (supportedImageTypes.includes(file.type)) {
    return {
      type: "image_url",
      image_url: {
        url: `data:${file.type};base64,${data}`,
      },
    };
  }

  // For PDFs, we'll represent them as text blocks with a special marker
  // since the SDK doesn't have native PDF support
  return {
    type: "text",
    text: `[PDF Document: ${file.name}]\nBase64 Data: data:application/pdf;base64,${data}`,
  };
}

// Helper to convert File to base64 string
export async function fileToBase64(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      // Remove the data:...;base64, prefix
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Type guard for Base64ContentBlock
export function isBase64ContentBlock(
  block: unknown,
): block is MultimodalContentBlock {
  if (typeof block !== "object" || block === null || !("type" in block))
    return false;
  
  // image_url type
  if (
    (block as { type: unknown }).type === "image_url" &&
    "image_url" in block &&
    typeof (block as { image_url?: unknown }).image_url === "object"
  ) {
    return true;
  }
  
  // text type
  if (
    (block as { type: unknown }).type === "text" &&
    "text" in block &&
    typeof (block as { text?: unknown }).text === "string"
  ) {
    return true;
  }
  
  return false;
}

// Helper to extract filename from content blocks for display
export function getFileNameFromBlock(block: MultimodalContentBlock): string | null {
  if (block.type === "text" && block.text.startsWith("[PDF Document:")) {
    const match = block.text.match(/\[PDF Document: (.*?)\]/);
    return match ? match[1] : null;
  }
  return null;
}

// Helper to check if a block is a PDF
export function isPDFBlock(block: MultimodalContentBlock): boolean {
  return block.type === "text" && block.text.startsWith("[PDF Document:");
}
