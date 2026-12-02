
"use client";

import { useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import "./private-contact.css";

export function ContactForm({ lang }: { lang?: string } = {}) {
  const pathname = usePathname();
  const en = (lang || pathname.split("/")[1]) === "en";

  const t = (pt: string, english: string) =>
    en ? english : pt;

  const [accepted, setAccepted] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!accepted) return;

    const data = new FormData(event.currentTarget);

    const message = [
      "*LP GLOBAL AFFAIRS*",
      "*NOVA SOLICITAÇÃO DE CONSULTORIA*",
      "",
      "━━━━━━━━━━━━━━━━━━",
      "",
      `*Nome:* ${data.get("name")}`,
      `*E-mail:* ${data.get("email")}`,
      `*WhatsApp:* ${data.get("phone")}`,
      `*Perfil:* ${data.get("profile")}`,
      `*Área de interesse:* ${data.get("interest")}`,
      `*Jurisdição:* ${data.get("country")}`,
      "",
      "*Mensagem:*",
      String(data.get("message") || ""),
      "",
      "*Política de privacidade:* Aceita",
      `*Idioma:* ${en ? "English" : "Português"}`,
      "",
      "━━━━━━━━━━━━━━━━━━",
      "",
      "Solicitação encaminhada pelo site institucional.",
      "*LP Global Affairs*",
      "Independent Private Advisory"
    ].join("\n");

    const url =
      "https://wa.me/5565999221436?text=" +
      encodeURIComponent(message);

    window.location.assign(url);
  }

  return (
    <div className="lp-contact-grid">

      <aside className="lp-contact-intro">
        <div className="lp-contact-kicker">
          BY PRIVATE APPOINTMENT
        </div>

        <div className="lp-contact-monogram">
          LP
          <small>GLOBAL AFFAIRS</small>
        </div>

        <h2>
          {t(
            "Cada cliente. Uma estratégia.",
            "Every client. A unique strategy."
          )}
        </h2>

        <p>
          {t(
            "Compreender seus objetivos é o primeiro passo para construir uma estratégia internacional personalizada.",
            "Understanding your objectives is the first step towards a personalized international strategy."
          )}
        </p>

        <div className="lp-contact-rule" />

        <span>
          DISCRETION<br />
          INTELLIGENCE<br />
          GLOBAL PERSPECTIVE
        </span>
      </aside>

      <form className="lp-contact-form" onSubmit={submit}>

        <div className="lp-contact-kicker">
          PRIVATE ENQUIRIES
        </div>

        <label>
          {t("Nome completo", "Full name")}
          <input
            name="name"
            autoComplete="name"
            required
            maxLength={150}
          />
        </label>

        <div className="lp-contact-columns">
          <label>
            E-mail
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={150}
            />
          </label>

          <label>
            WhatsApp
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+55"
              required
              maxLength={30}
            />
          </label>
        </div>

        <label>
          {t("Perfil do cliente", "Client profile")}

          <select name="profile" required defaultValue="">
            <option value="" disabled>
              {t("Selecione seu perfil", "Select your profile")}
            </option>

            <option value="Empresário">
              {t("Empresário", "Entrepreneur")}
            </option>

            <option value="Investidor">
              {t("Investidor", "Investor")}
            </option>

            <option value="Pessoa física">
              {t("Pessoa física", "Individual")}
            </option>

            <option value="Família">
              {t("Família", "Family")}
            </option>

            <option value="Empresa ou instituição">
              {t("Empresa ou instituição", "Company or institution")}
            </option>
          </select>
        </label>

        <label>
          {t("Área de interesse", "Area of interest")}

          <select name="interest" required defaultValue="">
            <option value="" disabled>
              {t("Selecione uma especialidade", "Select an expertise")}
            </option>

            <option value="Cidadania e residência internacional">
              Global Mobility
            </option>

            <option value="Internacionalização empresarial">
              Global Business
            </option>

            <option value="Arquitetura bancária internacional">
              Global Banking Architecture
            </option>

            <option value="Planejamento patrimonial">
              Private Office
            </option>

            <option value="Inteligência estratégica">
              Global Intelligence
            </option>

            <option value="Governança e conformidade">
              Governance &amp; Compliance
            </option>

            <option value="Consultoria personalizada">
              {t("Consultoria personalizada", "Tailored advisory")}
            </option>
          </select>
        </label>

        <label>
          {t("Jurisdição de interesse", "Jurisdiction of interest")}

          <select name="country" required defaultValue="">
            <option value="" disabled>
              {t("Selecione uma jurisdição", "Select a jurisdiction")}
            </option>

            <option value="Estados Unidos">
              {t("Estados Unidos", "United States")}
            </option>

            <option value="Emirados Árabes Unidos">
              {t("Emirados Árabes Unidos", "United Arab Emirates")}
            </option>

            <option value="Cazaquistão">
              {t("Cazaquistão", "Kazakhstan")}
            </option>

            <option value="Estônia">
              {t("Estônia", "Estonia")}
            </option>

            <option value="Paraguai">
              {t("Paraguai", "Paraguay")}
            </option>

            <option value="Albânia">
              {t("Albânia", "Albania")}
            </option>

            <option value="St. Kitts & Nevis">
              St. Kitts &amp; Nevis
            </option>

            <option value="Vanuatu">Vanuatu</option>

            <option value="Múltiplas jurisdições">
              {t("Múltiplas jurisdições", "Multiple jurisdictions")}
            </option>

            <option value="A definir">
              {t("A definir com a consultoria", "To be determined")}
            </option>
          </select>
        </label>

        <label>
          {t("Conte-nos sobre seus objetivos", "Tell us about your objectives")}

          <textarea
            name="message"
            rows={5}
            required
            maxLength={1500}
            placeholder={t(
              "Descreva brevemente seu projeto internacional...",
              "Briefly describe your international project..."
            )}
          />
        </label>

        <label className="lp-contact-consent">
          <input
            type="checkbox"
            required
            checked={accepted}
            onChange={e => setAccepted(e.target.checked)}
          />

          <span>
            {t(
              "Li a política de privacidade e autorizo o encaminhamento destas informações pelo WhatsApp para fins de atendimento.",
              "I have read the privacy policy and authorize the transfer of this information via WhatsApp for advisory enquiries."
            )}
          </span>
        </label>

        <button
          type="submit"
          disabled={!accepted}
          className="lp-contact-submit"
        >
          {t(
            "Iniciar atendimento privado",
            "Start private consultation"
          )} ↗
        </button>

        <p className="lp-contact-note">
          {t(
            "Você será direcionado ao WhatsApp para confirmar o envio. Não informe senhas, documentos ou dados bancários neste formulário.",
            "You will be redirected to WhatsApp to confirm sending. Do not enter passwords, identity documents or banking details."
          )}
        </p>

      </form>
    </div>
  );
}

export default ContactForm;
