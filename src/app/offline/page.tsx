import type { Metadata } from "next";
import Link from "next/link";
import { KDY_VOLAT, overenoSlovy, POKYNY } from "@/lib/pokyny";

export const metadata: Metadata = {
  title: "Pokyny bez internetu",
  description: "Co dělat, když se něco stane. Kroky podle úřadů s datem ověření, k vytištění i pro chvíli bez signálu.",
};

/*
  Stránka, kterou service worker ukáže, když není síť a stránka není v mezipaměti.

  Od 25. 12. 2026 nese i pokyny, protože bez signálu je člověk potřebuje
  nejvíc. Je to prostý text: žádné klikání, obrázky ani skripty, takže jde
  přečíst i tehdy, když se nestihl uložit vzhled. Bere stejná data jako úvod
  (src/lib/pokyny.ts), aby dvě znění nemohla vzniknout.
*/
export default function Offline() {
  return (
    <div className="mx-auto max-w-[760px] px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="titul-strany">Pokyny bez internetu</h1>
      <p className="uvodni-veta mt-5">Kroky jsou zkrácené podle úřadů. Znění se může změnit, proto má každý datum ověření. Na místě má přednost to, co říkají záchranáři.</p>
      <p className="mt-4 text-zaklad leading-relaxed text-tlum">Nejste připojení? Přehled, který jste už otevřeli, ukazuje poslední uložený stav, ne dnešek. Novinky řekne Český rozhlas i přes rádio na baterky.</p>

      <h2 className="titul-mensi mt-12">Kam volat</h2>
      <p className="mt-3 text-vetsi leading-snug text-inkoust"><b className="font-semibold">112</b> všechny složky · <b className="font-semibold">150</b> hasiči · <b className="font-semibold">155</b> záchranka · <b className="font-semibold">158</b> policie · <b className="font-semibold">1239</b> únik plynu</p>
      <p className="mt-2 text-zaklad leading-relaxed text-tlum">{KDY_VOLAT.ano} {KDY_VOLAT.ne}</p>

      {POKYNY.map((p) => (
        <section key={p.klic} className="mt-10 break-inside-avoid border-t border-linka pt-6">
          <h2 className="text-velke font-bold leading-tight text-inkoust">{p.nazev}</h2>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-vetsi leading-snug text-inkoust">
            {p.kroky.map((k) => <li key={k.co}><b className="font-semibold">{k.co}</b>{k.jak && <span className="text-tlum">, {k.jak}</span>}</li>)}
          </ol>
          {p.pozor && <p className="mt-3 text-zaklad font-semibold text-inkoust">{p.pozor}</p>}
          <p className="mt-2 text-drobne text-tlum">
            Zdroj: <a href={p.zdroj.url} rel="nofollow noopener noreferrer" className="odkaz">{p.zdroj.nazev}</a>{p.dalsiZdroj && <>, <a href={p.dalsiZdroj.url} rel="nofollow noopener noreferrer" className="odkaz">{p.dalsiZdroj.nazev}</a></>}, {overenoSlovy(p)}.
          </p>
        </section>
      ))}
      <p className="neni-tisk mt-10"><Link href="/" className="odkaz text-zaklad font-semibold">Zpět na přehled</Link></p>
    </div>
  );
}
