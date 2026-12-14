import React, { useCallback, useRef, useState } from "react";
import { toJpeg } from 'html-to-image'
import Map from "./Map"
import { shareUrl, useLevels } from "../useLevels"
import AdSlot, { adsOn } from "../AdSlot"
import ".././App.css"

const kofi = import.meta.env.VITE_KOFI_USERNAME;

function MapPage() {
    const divRef = useRef(null);
    const { levels, setLevels, viewingShared, showMine, keepShared } = useLevels();
    const [copied, setCopied] = useState(false);
    const copyLink = () => {
      const url = shareUrl(levels);
      navigator.clipboard.writeText(url)
        .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
        .catch(() => window.prompt('Copy this link to share your map:', url));
    };
    const reset = () => {
      if (window.confirm('Clear your whole map? This can\'t be undone.')) setLevels({});
    };
  
    const fileName = 'NZMap.jpg'
  
    const downloadJpg = useCallback(() => {
      if (divRef.current === null) {
        return
      }
      toJpeg(divRef.current, { cacheBust: true, })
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
        <section>
            <section className="Map-container">
                {viewingShared && (
                    <div className="shared-banner">
                        You're looking at a map someone shared. Your own map is still saved.
                        {' '}<button type="button" onClick={showMine}>Show my map</button>
                        {' '}<button type="button" onClick={() => window.confirm('Replace your saved map with this one?') && keepShared()}>Make this my map</button>
                    </div>
                )}
                <section className="Map-padding" ref={divRef}>
                    <Map levels={levels} setLevels={setLevels}/>
                </section>
                <div className="map-buttons">
                    <button type="button" className="save-image-button" onClick={downloadJpg}>Save Image</button>
                    <button type="button" className="save-image-button" onClick={copyLink}>{copied ? 'Link copied' : 'Copy link'}</button>
                    <button type="button" className="save-image-button" onClick={reset}>Reset map</button>
                </div>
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