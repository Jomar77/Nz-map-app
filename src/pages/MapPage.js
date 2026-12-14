import React, {  useCallback, useRef } from "react";
import { toJpeg } from 'html-to-image'
import Map from "./Map"
import AdSlot, { adsOn } from "../AdSlot"
import ".././App.css"

const kofi = process.env.REACT_APP_KOFI_USERNAME;

function MapPage() {
    const divRef = useRef(null);
  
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
                <section className="Map-padding" ref={divRef}>
                    <Map/>
                </section>
                <section className="save-image-button" onClick={downloadJpg}>Save Image</section>
            </section>

    <AdSlot/>

    <section className="donate">
      Based on <a className="link" href="https://github.com/OSSPhilippines/philippines-travel-level-map" target="_blank" rel="noopener noreferrer">Denz Del Villar's Philippines Travel Level map↗</a>.
      {' '}<a className="link" href="https://github.com/Jomar77/Nz-map-app" target="_blank" rel="noopener noreferrer">Source code↗</a> (GPL-3.0).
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