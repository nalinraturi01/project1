mapboxgl.accessToken = mapToken;

const map = new mapboxgl.Map({
    container: "map",
    style: "mapbox://styles/mapbox/streets-v12",
    zoom: 9,
    center: listing.geometry.coordinates
});

// Navigation controls
map.addControl(new mapboxgl.NavigationControl());

// Disable scroll zoom if you don't want the page to zoom while scrolling
// map.scrollZoom.disable();

// Add marker for the listing
const marker = new mapboxgl.Marker({
    color: "red",
    rotation: 45
})
    .setLngLat(listing.geometry.coordinates)
    .setPopup(
        new mapboxgl.Popup({
            offset: 25
        }).setHTML(`
            <h4>${listing.location}</h4>
            <p>Exact Location provided after booking</p>
        `)
    )
    .addTo(map);

// Optional: open popup automatically
// marker.togglePopup();