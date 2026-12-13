"use client";
import { useState } from "react";
import { services, places } from "../data";

const contactNumber = "5565999221436";

function selectedIndex(value, count) {
  return typeof value === "string" &&
    /^\d{1,2}$/.test(value) &&
    Number(value) < count
    ? String(Number(value))
    : "";
}

export default function Contact({ lang, initialArea, initialCountry }) {
  const pt = lang === "pt";
  const local = (portuguese, english) => (pt ? portuguese : english);
  const areas = [
    ...services.map((service) => service[pt ? 1 : 2]),
    local("Consultoria personalizada", "Custom advisory"),
  ];
  const countries = [
    ...places.map((place) => place[pt ? 0 : 1]),
    local("Outro país", "Another country"),
    local("Múltiplas jurisdições", "Multiple countries"),
    local("A definir", "Undecided"),
  ];
  const [area, setArea] = useState(() =>
    selectedIndex(initialArea, areas.length),
  );
  const [country, setCountry] = useState(() =>
    selectedIndex(initialCountry, countries.length),
  );
  const [destination, setDestination] = useState("");
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const other = country === String(places.length);
  const message = [
    local(
      "Olá, LP Global Affairs! Gostaria de solicitar uma reunião privada.",
      "Hello, LP Global Affairs. I would like to request a private meeting.",
    ),
    name.trim() && local("Nome", "Name") + " — " + name.trim(),
    area !== "" && local("Interesse", "Interest") + " — " + areas[Number(area)],
    country !== "" &&
      local("Destino", "Destination") +
        " — " +
        (other && destination.trim()
          ? destination.trim()
          : countries[Number(country)]),
    goal.trim() && local("Objetivo", "Objective") + " — " + goal.trim(),
  ]
    .filter(Boolean)
    .join("\n");
  const whatsapp =
    "https://wa.me/" + contactNumber + "?text=" + encodeURIComponent(message);
  return (
    <main id="top" className="inner info-page">
      <div className="kicker">LP Global Affairs</div>
      <h1>
        {local("Atendimento", "Private")}{" "}
        <em>{local("privado.", "enquiries.")}</em>
      </h1>
      <p>
        {local(
          "Converse com a equipe sobre seu projeto internacional. Você pode começar agora ou incluir alguns detalhes na mensagem.",
          "Speak with our team about your international plans. Start a conversation now or add a few details to your message.",
        )}
      </p>
      <form
        className="enquiry"
        onSubmit={(event) => {
          event.preventDefault();
          window.location.assign(whatsapp);
        }}
      >
        <details
          open={
            initialArea !== undefined ||
            initialCountry !== undefined ||
            undefined
          }
        >
          <summary>
            {local(
              "Personalizar a mensagem (opcional)",
              "Personalise your message (optional)",
            )}
            <i aria-hidden="true" />
          </summary>
          <div className="enquiry-fields">
            <label>
              {local("Como podemos chamar você?", "What should we call you?")}
              <input
                autoComplete="given-name"
                value={name}
                maxLength={70}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              {local("Área de interesse", "Practice area")}
              <select value={area} onChange={(e) => setArea(e.target.value)}>
                <option value="">
                  {local("Escolher depois", "Decide later")}
                </option>
                {areas.map((v, i) => (
                  <option key={v} value={i}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {local("País de interesse", "Country of interest")}
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              >
                <option value="">
                  {local("Escolher depois", "Decide later")}
                </option>
                {countries.map((v, i) => (
                  <option key={v} value={i}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            {other && (
              <label>
                {local("Qual país?", "Which country?")}
                <input
                  value={destination}
                  maxLength={70}
                  onChange={(e) => setDestination(e.target.value)}
                />
              </label>
            )}
            <label className="wide">
              {local("O que deseja planejar?", "What would you like to plan?")}
              <textarea
                value={goal}
                maxLength={500}
                onChange={(e) => setGoal(e.target.value)}
              />
            </label>
          </div>
        </details>
        <p className="fine">
          {local(
            "Ao continuar, o WhatsApp receberá o texto preparado. Você poderá editá-lo antes de enviar. Evite incluir documentos, senhas ou dados bancários.",
            "Continuing shares the prepared text with WhatsApp. You can edit it before sending. Please leave out documents, passwords and bank details.",
          )}
        </p>
        <a className="pill filled" href={whatsapp}>
          {local("Conversar no WhatsApp", "Chat on WhatsApp")} ↗
        </a>
        <span className="fine">+55 (65) 99922-1436</span>
      </form>
      <p className="info-links">
        <a href={"/" + lang + "/privacy"}>{local("Privacidade", "Privacy")}</a>
        <a href={"/" + lang + "/terms"}>
          {local("Termos de uso", "Terms of use")}
        </a>
      </p>
    </main>
  );
}
