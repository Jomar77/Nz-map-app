import React, { useEffect } from "react";

const client = process.env.REACT_APP_ADSENSE_CLIENT;
const slot = process.env.REACT_APP_ADSENSE_SLOT;
export const adsOn = Boolean(client && slot);

// Renders nothing, and loads nothing from Google, until both IDs are set at build time.
function AdSlot() {
  useEffect(() => {
    if (!adsOn) return;
    if (!document.querySelector("script[data-adsense]")) {
      const s = document.createElement("script");
      s.async = true;
      s.crossOrigin = "anonymous";
      s.dataset.adsense = "";
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
      document.head.appendChild(s);
    }
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }, []);

  if (!adsOn) return null;
  return (
    <ins className="adsbygoogle" style={{ display: "block" }}
      data-ad-client={client} data-ad-slot={slot}
      data-ad-format="auto" data-full-width-responsive="true" />
  );
}

export default AdSlot;
