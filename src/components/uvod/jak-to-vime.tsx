import { SBER_JAK_CASTO } from "@/config/web";
import { kdyKratce } from "@/lib/cas";
import type { SnimekPrehledu } from "@/lib/prehled/typy";
import { AkceBoxu, Box } from "../box";

/*
  Jak to víme. Tichý blok pod odpověďmi: důvěra stojí na tom, že web řekne
  i to, co nečte. Bez kroužku a bez plochy, aby s odpověďmi nesoupeřil.
*/
export function JakToVime({ snimek, ted }: { snimek: SnimekPrehledu; ted: number }) {
  const zdroju = snimek.zdroje.filter((z) => !z.blokovany);
  const ok = zdroju.filter((z) => z.posledniVysledek === "ok").length;
  const nepusti = snimek.zdroje.filter((z) => z.blokovany && (z.klic === "e-sbirka" || z.klic === "hrad")).length > 0;
  return (
    <Box id="jak-to-vime" tvar="tichy" nadpis="Jak to víme" akce={<AkceBoxu kam="/metodika/" mereni="Jak to víme: metodika">Jak pracujeme</AkceBoxu>}>
      <dl className="mt-4 space-y-4 text-male leading-relaxed text-tlum">
        <div>
          <dt className="font-semibold text-inkoust">Čteme přímo úřady</dt>
          <dd>Weby úřadů a provozovatelů procházíme {SBER_JAK_CASTO}.{snimek.beh.kdy ? ` Naposledy ${kdyKratce(snimek.beh.kdy, ted)}, odpovědělo ${ok} z ${zdroju.length}.` : ""}</dd>
        </div>
        <div>
          <dt className="font-semibold text-inkoust">Doložené má dva zdroje, nebo úřad</dt>
          <dd>Slovo „doloženo“ dostane jen to, co potvrdil úřad nebo aspoň dvě nezávislé redakce.</dd>
        </div>
        <div>
          <dt className="font-semibold text-inkoust">Co neumíme</dt>
          <dd>Nečteme pokyny hasičů, krajů a obcí ani místní výpadky.{nepusti ? " Sbírka zákonů a web prezidenta automaty nepouštějí." : ""} Když něco nenajdeme, neznamená to, že to není.</dd>
        </div>
      </dl>
    </Box>
  );
}
