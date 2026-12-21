function getRandomInRange(from, to, fixed) {
return (Math.random() * (to - from) + from).toFixed(fixed) * 1;
// .toFixed() returns string, so ' * 1' is a trick to convert to number
}

async function loadMap() {

  var map = L.map('map').setView([37.0902, -95.7129], 4);

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {

    maxZoom: 19,
    attribution: 
    '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',

  }).addTo(map);

  var popup = L.popup();

  function onMapClick(e) {
    popup
      .setLatLng(e.latlng)
      .setContent("You clicked the map at " + e.latlng.toString())
      .openOn(map);
  }

  map.on('click', onMapClick);

  const detailsContainer = document.getElementById('marker-details');

  /* Generate three random sets of coordinates.  These limits cannot go beyond 
    the following limit, aka, nowhere outside the US. */
  for (let i = 1; i <= 3; i++) {

    let lat = getRandomInRange(30, 40, 3);
    let long = getRandomInRange(-80, -110, 3);

    /* Creating the style of each cordinates. */
    const markerHeading = document.createElement('p');
    markerHeading.style.fontWeight = 'bold';
    markerHeading.style.margin = '16px 0 4px 0';
    markerHeading.textContent = 
    `Marker ${i}: Latitude: ${lat}, Longitude: ${long}`;
    detailsContainer.appendChild(markerHeading);

    const localityParagraph = document.createElement('p');
    localityParagraph.style.margin = '0 0 12px 0 ';
    localityParagraph.textContent = `Locality: Fetching...`;
    detailsContainer.appendChild(localityParagraph);

    /* Calling the API to get the locality of the coordinates. */
    try {

      const API_URL = 
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${long}&localityLanguage=en`;
      const response = await fetch(API_URL);
      const data = await response.json();

      /* Extract the locality from the API, otherwise fallback if the API runs 
      into an error or if the marker manage to land in a body of water. */
      const localityName = data.locality || 
      "Unkown locality / Marker landed in a body of Water.";
      localityParagraph.textContent = `Locality: ${localityName}`;

      /* Adding the random cordinates using a marker onto the map. */
      L.marker([lat, long]).addTo(map).bindPopup(`<b>Marker ${i} </b> <br/> ${localityName}`);

    } 
    
    catch (error) {

      console.error("Failed to fetch API: ", error);
      localityParagraph.textContent = `Locality: Error retrieving data`;

    }

  }

}

window.onload = loadMap;