import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Zap, UserX } from "lucide-react";
import { SearchBox } from "@/components/site/SearchBox";
import { ToolCard, CategoryCard, ArticleCard } from "@/components/site/Cards";
import { SectionTitle, AdSlot } from "@/components/site/Layout";
import { categories } from "@/data/categories";
import { homepagePopularTools, recentTools, tools } from "@/data/tools";
import { articles } from "@/data/articles";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: "Conta Gênio — Calculadoras e ferramentas online grátis",
      description:
        "Calculadoras gratuitas de porcentagem, juros, área, datas, texto e muito mais. Sem cadastro, rápidas e com cálculos feitos no seu navegador.",
      path: "/",
    }),
  component: Index,
});

function Index() {
  return (
    <>
      <section className="bg-hero relative overflow-hidden text-primary-foreground">
        <div className="hero-grid absolute inset-0" aria-hidden />
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal/25 blur-3xl" aria-hidden />
        <div className="container-site relative py-14 sm:py-20 lg:py-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/15 bg-primary-foreground/10 px-3 py-1 text-xs font-semibold">
            <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
            {tools.length} ferramentas gratuitas · sem cadastro
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Calculadoras online grátis para <span className="text-accent">resolver suas contas.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg font-medium text-primary-foreground/85 sm:text-xl">
            Simplifique suas contas. Resolva seu dia.
          </p>
          <SearchBox size="lg" className="mt-8 max-w-2xl" />
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-primary-foreground/80">
            <li className="flex items-center gap-2"><Zap className="h-4 w-4 text-teal" aria-hidden /> Resultado instantâneo</li>
            <li className="flex items-center gap-2"><UserX className="h-4 w-4 text-teal" aria-hidden /> Sem cadastro</li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-teal" aria-hidden /> Dados não armazenados</li>
          </ul>
        </div>
      </section>

      <div className="container-site">
        <section className="pt-12">
          <SectionTitle
            title="Calculadoras populares"
            action={<Link to="/ferramentas" className="text-sm font-semibold text-teal-strong hover:underline">Ver todas</Link>}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {homepagePopularTools().map((t) => <ToolCard key={t.slug} tool={t} />)}
          </div>
        </section>

        <AdSlot slot="conteudo" />

        <section className="pt-12">
          <SectionTitle title="Categorias" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => <CategoryCard key={c.slug} category={c} />)}
          </div>
        </section>

        <section className="pt-12">
          <SectionTitle title="Ferramentas recentes" action={<Link to="/ferramentas" className="text-sm font-semibold text-teal-strong hover:underline">Ver todas</Link>} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentTools(6).map((t) => <ToolCard key={t.slug} tool={t} />)}
          </div>
        </section>

        <section className="mt-14 rounded-3xl border border-border bg-muted/50 p-5 sm:p-8">
          <SectionTitle
            title="Artigos e guias"
            action={<Link to="/blog" className="text-sm font-semibold text-teal-strong hover:underline">Ver blog</Link>}
          />
          <div className="grid gap-4 md:grid-cols-3">
            {articles.slice(0, 3).map((a) => <ArticleCard key={a.slug} article={a} />)}
          </div>
        </section>
      </div>
    </>
  );
}
