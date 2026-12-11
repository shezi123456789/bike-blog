export type BikeInput = {
  name: string;
  brand: string;
  modelYear: number;
  category: string;
  engineCc: number;
  powerHp: number | null;
  torqueNm: number | null;
  topSpeedKmh: number | null;
  weightKg: number | null;
  price: number | null;
  description: string;
  imageUrl: string | null;
  status: "draft" | "published";
};

type ParseResult = { data: BikeInput } | { error: string };

function text(value: unknown): string {
  if (value === undefined || value === null) return "";
  return String(value).trim();
}

function requiredInt(value: unknown): number | null {
  const s = text(value);
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? Math.round(n) : null;
}

// number = valid, null = left empty, "invalid" = not a number
function optionalNumber(value: unknown, round: boolean): number | null | "invalid" {
  const s = text(value);
  if (!s) return null;
  const n = Number(s);
  if (!Number.isFinite(n)) return "invalid";
  return round ? Math.round(n) : n;
}

export function parseBikeInput(body: unknown): ParseResult {
  if (!body || typeof body !== "object") {
    return { error: "Invalid request body" };
  }
  const b = body as Record<string, unknown>;

  const name = text(b.name);
  const brand = text(b.brand);
  const category = text(b.category);
  const description = text(b.description);

  if (!name) return { error: "Name is required" };
  if (!brand) return { error: "Brand is required" };
  if (!category) return { error: "Category is required" };
  if (!description) return { error: "Description is required" };

  const modelYear = requiredInt(b.modelYear);
  if (modelYear === null) return { error: "Model year must be a number" };

  const engineCc = requiredInt(b.engineCc);
  if (engineCc === null) return { error: "Engine CC must be a number" };

  const powerHp = optionalNumber(b.powerHp, false);
  if (powerHp === "invalid") return { error: "Power (HP) must be a number" };

  const torqueNm = optionalNumber(b.torqueNm, false);
  if (torqueNm === "invalid") return { error: "Torque (Nm) must be a number" };

  const topSpeedKmh = optionalNumber(b.topSpeedKmh, true);
  if (topSpeedKmh === "invalid") {
    return { error: "Top speed must be a number" };
  }

  const weightKg = optionalNumber(b.weightKg, true);
  if (weightKg === "invalid") return { error: "Weight must be a number" };

  const price = optionalNumber(b.price, false);
  if (price === "invalid") return { error: "Price must be a number" };

  const imageUrl = text(b.imageUrl);
  if (imageUrl && !/^https?:\/\//i.test(imageUrl)) {
    return { error: "Image URL must start with http:// or https://" };
  }

  return {
    data: {
      name,
      brand,
      modelYear,
      category,
      engineCc,
      powerHp,
      torqueNm,
      topSpeedKmh,
      weightKg,
      price,
      description,
      imageUrl: imageUrl || null,
      status: b.status === "published" ? "published" : "draft",
    },
  };
}
