mapboxgl.accessToken = mapToken;

const map = new mapboxgl.Map({
  container: "listing-map",

  style: "mapbox://styles/mapbox/streets-v12",

  center: [78.9629, 20.5937],

  zoom: 1.5,
});

map.on("load", () => {

  // --------------------------------
  // GeoJSON source
  // --------------------------------

  map.addSource("listings", {
    type: "geojson",

    data: listingsGeoJSON,

    cluster: true,

    clusterMaxZoom: 14,

    clusterRadius: 50,
  });


  // --------------------------------
  // Cluster circles
  // --------------------------------

  map.addLayer({
    id: "clusters",

    type: "circle",

    source: "listings",

    filter: ["has", "point_count"],

    paint: {
      "circle-color": [
        "step",
        ["get", "point_count"],

        "#51bbd6",
        10,
        "#f1f075",
        30,
        "#f28cb1",
      ],

      "circle-radius": [
        "step",
        ["get", "point_count"],

        20,
        10,
        30,
        30,
        40,
      ],
    },
  });


  // --------------------------------
  // Cluster number
  // --------------------------------

  map.addLayer({
    id: "cluster-count",

    type: "symbol",

    source: "listings",

    filter: ["has", "point_count"],

    layout: {
      "text-field": [
        "get",
        "point_count_abbreviated",
      ],

      "text-size": 12,
    },
  });


  // --------------------------------
  // Individual points
  // --------------------------------

  map.addLayer({
    id: "unclustered-point",

    type: "circle",

    source: "listings",

    filter: [
      "!",
      ["has", "point_count"],
    ],

    paint: {
      "circle-color": "#fe424d",

      "circle-radius": 7,

      "circle-stroke-width": 1,

      "circle-stroke-color": "#fff",
    },
  });


  // --------------------------------
  // Cluster click
  // --------------------------------

  map.on(
    "click",
    "clusters",
    (e) => {

      const features =
        map.queryRenderedFeatures(
          e.point,
          {
            layers: ["clusters"],
          }
        );

      const clusterId =
        features[0].properties.cluster_id;

      map
        .getSource("listings")
        .getClusterExpansionZoom(
          clusterId,
          (err, zoom) => {

            if (err) return;

            map.easeTo({
              center:
                features[0].geometry.coordinates,

              zoom,
            });

          }
        );
    }
  );


  // --------------------------------
  // Individual marker click
  // --------------------------------

  map.on(
    "click",
    "unclustered-point",
    (e) => {

      const properties =
        e.features[0].properties;

      const coordinates =
        e.features[0].geometry.coordinates.slice();

      const popupHTML = `
        <div>
          <h6>${properties.title}</h6>

          <p>
            ${properties.location}
          </p>

          <strong>
            ₹${Number(
              properties.price
            ).toLocaleString("en-IN")}
            / night
          </strong>

          <br>

          <a
            href="/listings/${properties.id}"
          >
            View property
          </a>
        </div>
      `;

      new mapboxgl.Popup()
        .setLngLat(coordinates)
        .setHTML(popupHTML)
        .addTo(map);
    }
  );


  // --------------------------------
  // Cursor
  // --------------------------------

  map.on(
    "mouseenter",
    "clusters",
    () => {
      map.getCanvas().style.cursor =
        "pointer";
    }
  );

  map.on(
    "mouseleave",
    "clusters",
    () => {
      map.getCanvas().style.cursor =
        "";
    }
  );

});