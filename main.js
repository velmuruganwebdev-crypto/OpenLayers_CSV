import 'ol/ol.css';
import { Map, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Icon, Style } from 'ol/style';
import { fromLonLat } from 'ol/proj';
import Papa from 'papaparse';

// 1. Base map
const map = new Map({
  target: 'map',
  layers: [new TileLayer({ source: new OSM() })],
  view: new View({
    center: fromLonLat([78.0, 9.7]),
    zoom: 7,
  }),
});

// 2. Load CSV file
Papa.parse('./trajectory_low.csv', {
  download: true,
  header: true,
  complete: function(results) {
    const features = results.data.map((row) => {
      const lon = parseFloat(row.lon);
      const lat = parseFloat(row.lat);

      if (!isNaN(lon) && !isNaN(lat)) {
        const feature = new Feature({
          geometry: new Point(fromLonLat([lon, lat])),
        });

        feature.setStyle(
          new Style({
            image: new Icon({
              src: 'https://openlayers.org/en/latest/examples/data/icon.png',
              scale: 0.5,
            }),
          })
        );

        return feature;
      }
    }).filter(Boolean);

    // 3. Vector source + layer
    const vectorSource = new VectorSource({ features });
    const vectorLayer = new VectorLayer({ source: vectorSource });
    map.addLayer(vectorLayer);

    // 4. Fit view to markers
    map.getView().fit(vectorSource.getExtent(), {
      padding: [50, 50, 50, 50],
      maxZoom: 12,
    });
  },
});
