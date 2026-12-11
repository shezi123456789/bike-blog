import { prisma } from "@/lib/prisma";
import { parseBikeInput } from "@/lib/bikeInput";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const bikes = await prisma.bike.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(bikes);
}

function slugify(brand: string, name: string) {
  return `${brand}-${name}`
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = parseBikeInput(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const input = parsed.data;

  const baseSlug = slugify(input.brand, input.name) || "bike";

  try {
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.bike.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const bike = await prisma.bike.create({
      data: { ...input, slug },
    });

    return NextResponse.json(bike);
  } catch (err) {
    console.error("Create bike failed:", err);
    return NextResponse.json(
      { error: "Could not save the bike. Check the server logs." },
      { status: 500 },
    );
  }
}
