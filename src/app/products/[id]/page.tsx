import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductById, CATALOG_PRODUCTS, PRODUCTS } from "@/lib/data";
import { repoGetProduct } from "@/server/repo";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PerksDrawer } from "@/components/PerksDrawer";
import { ProductDetailClient } from "@/sections/ProductDetailClient";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const ids = new Set([
    ...CATALOG_PRODUCTS.map((p) => p.id),
    ...PRODUCTS.map((p) => p.id),
  ]);
  return Array.from(ids).map((id) => ({ id }));
}

async function resolveProduct(id: string) {
  return (await repoGetProduct(id)) ?? getProductById(id) ?? null;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await resolveProduct(id);
  if (!product) {
    return { title: "Product Not Found — Zovia" };
  }
  return {
    title: `Zovia — ${product.title}`,
    description:
      product.description ??
      `${product.title} by ${product.maker} (${product.location}).`,
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await resolveProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main
        id="main"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 lg:px-6"
      >
        <ProductDetailClient product={product} />
      </main>
      <Footer />
      <PerksDrawer />
    </div>
  );
}
