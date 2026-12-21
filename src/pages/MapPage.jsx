import React, { useCallback, useEffect, useRef, useState } from "react";
import { toJpeg } from 'html-to-image'
import Map from "./Map"
import { useLevels } from "../useLevels"
import AdSlot, { adsOn } from "../AdSlot"
import ".././App.css"

const kofi = import.meta.env.VITE_KOFI_USERNAME;

function MapPage() {
    const divRef = useRef(null);
    const { levels, setLevels, viewingShared, keepOwnMap, adoptSharedMap, linkToMap } = useLevels();
    const [copied, setCopied] = useState(null); // the link shown after Copy link, or null
    useEffect(() => setCopied(null), [levels]); // a changed map makes the shown link stale

    const copyLink = async () => {
      const link = linkToMap();
      setCopied(null); // so a second copy is announced again
      try {
        await navigator.clipboard.writeText(link);
        setCopied({ link, ok: true });
      } catch {
        // Clipboard blocked (older browsers, some in-app browsers): show the link to copy by hand.
        setCopied({ link, ok: false });
      }
    };
    const reset = () => {
      if (window.confirm('Clear your whole map? This can\'t be undone.')) setLevels({});
    };
  
    const fileName = 'NZMap.jpg'
  
    const downloadJpg = useCallback(() => {
      if (divRef.current === null) {
        return
      }
      // margin 0: html-to-image copies the computed centring margin onto the copy,
      // which would shift the map out of the saved picture.
      toJpeg(divRef.current, { cacheBust: true, style: { margin: '0' } })
        .then((dataUrl) => {
          const link = document.createElement('a')
          link.download = `${fileName}`
          link.href = dataUrl
          link.click()
        })
        .catch((err) => {
          console.log(err)
        })
    }, [divRef]);

    return (
        <section className="map-page">
            <section className="Map-container">
                {viewingShared && (
                    <div className="shared-banner" role="region" aria-label="Shared map">
                        <span>You're looking at a map someone shared. Your own map is still saved, and changes here aren't kept until you choose.</span>
                        <button type="button" className="shared-banner-button" onClick={keepOwnMap}>Keep my own map</button>
                        <button type="button" className="shared-banner-button" onClick={adoptSharedMap}>Use this map</button>
                    </div>
                )}
                <div className="map-scroll">
                    <section className="Map-padding" ref={divRef}>
                        <Map levels={levels} setLevels={setLevels}/>
                    </section>
                </div>
                <div className="map-buttons">
                    <button type="button" className="save-image-button" onClick={copyLink}>Copy link</button>
                    <button type="button" className="save-image-button" onClick={downloadJpg}>Save Image</button>
                    <button type="button" className="save-image-button" onClick={reset}>Reset map</button>
                </div>
                {copied && (
                    <p className="copy-status" role="status">
                        {copied.ok ? 'Link copied. Anyone who opens it sees this map.' : 'Copy this link to share your map:'}
                    </p>
                )}
                {copied && !copied.ok && (
                    <input className="copy-field" readOnly value={copied.link} aria-label="Link to your map"
                        onFocus={(e) => e.target.setSelectionRange(0, e.target.value.length)} />
                )}
            </section>

    <AdSlot/>

    <section className="donate">
      Based on <a className="link" href="https://github.com/OSSPhilippines/philippines-travel-level-map" target="_blank" rel="noopener noreferrer">Denz Del Villar's Philippines Travel Level map↗</a>.
      {' '}<a className="link" href="https://github.com/Jomar77/Nz-map-app" target="_blank" rel="noopener noreferrer">Source code↗</a> (GPL-3.0).
      {' '}District boundaries: Territorial Authority 2026 Clipped, <a className="link" href="https://datafinder.stats.govt.nz/" target="_blank" rel="noopener noreferrer">Stats NZ↗</a>, licensed under <a className="link" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0↗</a>, simplified and reprojected for this map.
      {kofi && <> <a className="link" href={`https://ko-fi.com/${encodeURIComponent(kofi)}`} target="_blank" rel="noopener noreferrer">Support me on Ko-fi↗</a></>}
      <details className="privacy">
        <summary>Privacy</summary>
        This map runs in your browser and doesn't store or send anything about you.
        {adsOn && <> Ads on this page come from Google, which uses cookies to show ads based on your visits here and to other sites. See <a className="link" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">how Google uses this data↗</a> and change it in <a className="link" href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer">My Ad Center↗</a>.</>}
      </details>
    </section>
        
        </section>
    );
};

export default MapPage;