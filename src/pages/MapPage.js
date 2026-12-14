import React, {  useCallback, useRef } from "react";
import { toJpeg } from 'html-to-image'
import Map from "./Map"
import ".././App.css"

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

    <section className="donate">
      Based on <a className="link" href="https://github.com/OSSPhilippines/philippines-travel-level-map" target="_blank" rel="noopener noreferrer">Denz Del Villar's Philippines Travel Level map↗</a>.
      {' '}<a className="link" href="https://github.com/Jomar77/Nz-map-app" target="_blank" rel="noopener noreferrer">Source code↗</a> (GPL-3.0).
    </section>
        
        </section>
    );
};

export default MapPage;