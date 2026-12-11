import { prisma } from "@/lib/prisma";
import { parseBikeInput } from "@/lib/bikeInput";
import { NextRequest, NextResponse } from "next/server";

type Ctx = { params: Promise<{ id: string }> };

function isNotFound(err: unknown) {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "P2025"
  );
}

export async function GET(_request: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const bike = await prisma.bike.findUnique({ where: { id } });

  if (!bike) {
    return NextResponse.json({ error: "Bike not found" }, { status: 404 });
  }
  return NextResponse.json(bike);
}

export async function PUT(request: NextRequest, { params }: Ctx) {
  const { id } = await params;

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

  try {
    const bike = await prisma.bike.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json(bike);
  } catch (err) {
    if (isNotFound(err)) {
      return NextResponse.json({ error: "Bike not found" }, { status: 404 });
    }
    console.error("Update bike failed:", err);
    return NextResponse.json(
      { error: "Could not update the bike. Check the server logs." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const { id } = await params;

  try {
    await prisma.bike.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    if (isNotFound(err)) {
      return NextResponse.json({ error: "Bike not found" }, { status: 404 });
    }
    console.error("Delete bike failed:", err);
    return NextResponse.json(
      { error: "Could not delete the bike. Check the server logs." },
      { status: 500 },
    );
  }
}
