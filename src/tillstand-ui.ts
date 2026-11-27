import { tolkaVaderkod } from "./api";
import type { Vader } from "./typer";

type Alternativ<K extends { typ: "klar" }> = {
  vidForsokIgen: () => void;
  visaKlar: (container: HTMLElement, tillstand: K) => void;
};

// Dag 8: visa tillstånden i sidan.

// Skriver ut rätt sak i container beroende på tillstånd.
//   { typ: "laddar" }                 -> <p class="laddar" role="status">Laddar...</p>
//   { typ: "tomt" }                   -> <p class="tom">Inga rätter hittades.</p>
//   { typ: "fel", meddelande }        -> <div class="fel" role="alert"> med en <p> (texten "Något gick fel: " + meddelandet)
//                                        och en <button type="button" class="forsok-igen">Försök igen</button>.
//                                        Klick på knappen anropar alternativ.vidForsokIgen?.().
//   { typ: "klar", ... }              -> tömmer container och anropar alternativ.visaKlar?.(container, tillstand)
// Töm alltid container först (replaceChildren). Använd textContent, aldrig innerHTML.
export function visaTillstand<K extends { typ: "klar" }>(
  container: HTMLElement,
  tillstand:
    | { typ: "laddar" }
    | { typ: "tomt" }
    | { typ: "fel"; meddelande: string }
    | K,
  alternativ: Partial<Alternativ<K>>
): void {
  container.replaceChildren();

  switch (tillstand.typ) {
    case "laddar": {
      const text = document.createElement("p");
      text.className = "laddar";
      text.setAttribute("role", "status");
      text.textContent = "Laddar...";
      container.append(text);
      break;
    }

    case "tomt": {
      const text = document.createElement("p");
      text.className = "tom";
      text.textContent = "Inga rätter hittades.";
      container.append(text);
      break;
    }

    case "fel": {
      const ruta = document.createElement("div");
      ruta.className = "fel";
      ruta.setAttribute("role", "alert");

      const text = document.createElement("p");
      text.textContent = `Något gick fel: ${tillstand.meddelande}`;

      const knapp = document.createElement("button");
      knapp.type = "button";
      knapp.className = "forsok-igen";
      knapp.textContent = "Försök igen";
      knapp.addEventListener("click", () => {
        alternativ.vidForsokIgen?.();
      });

      ruta.append(text, knapp);
      container.append(ruta);
      break;
    }

    case "klar":
      alternativ.visaKlar?.(container, tillstand);
      break;
  }
}

// Skriver vädret i container som en <p class="vader-rad">, till exempel:
//   "Stockholm: 8.4 °C, mest klart eller molnigt, vind 14.2 km/h"
// vader är { temperatur, vindhastighet, kod }. Använd tolkaVaderkod.
export function visaVader(
  container: HTMLElement,
  stad: string,
  vader: Vader
): void {
  const rad = document.createElement("p");
  rad.className = "vader-rad";
  rad.textContent =
    `${stad}: ${vader.temperatur} °C, ${tolkaVaderkod(vader.kod)}, ` +
    `vind ${vader.vindhastighet} km/h`;

  container.replaceChildren(rad);
}