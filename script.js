document.addEventListener("DOMContentLoaded", function () {
    let stateDropdown = document.getElementById("state");
    let cityDropdown = document.getElementById("city");
    let prayerTimesDiv = document.getElementById("prayer-times");

    // Load cities.json
    fetch("cities.json")
        .then(response => response.json())
        .then(data => {
            // Populate state dropdown
            Object.keys(data).forEach(state => {
                let option = document.createElement("option");
                option.value = state;
                option.textContent = state;
                stateDropdown.appendChild(option);
            });

            // When a state is selected, update the city dropdown
            stateDropdown.addEventListener("change", function () {
                let selectedState = this.value;
                cityDropdown.innerHTML = '<option value="">-- Select City --</option>'; // Clear previous cities

                if (selectedState && data[selectedState]) {
                    data[selectedState].forEach(city => {
                        let option = document.createElement("option");
                        option.value = city;
                        option.textContent = city;
                        cityDropdown.appendChild(option);
                    });
                }
            });
        })
        .catch(error => console.error("Error loading city data:", error));

    // Function to convert 24-hour time to 12-hour AM/PM format
    function convertTo12Hour(time) {
        let [hours, minutes] = time.split(":");
        let period = hours >= 12 ? "PM" : "AM";
        hours = hours % 12 || 12; // Convert 0 to 12 for 12 AM
        return `${hours}:${minutes} ${period}`;
    }

    function updateHijriDate() {
        let today = new Date();
        let day = today.getDate();
        let month = today.getMonth() + 1;
        let year = today.getFullYear();
        
        let apiURL = `https://api.aladhan.com/v1/gToH?date=${day}-${month}-${year}`;
    
        fetch(apiURL)
            .then(response => response.json())
            .then(data => {
                if (data.code === 200) {
                    let hijriDate = data.data.hijri.day + " " +
                                    data.data.hijri.month.en + " " +
                                    data.data.hijri.year;
                    document.getElementById("hijri-date").innerHTML = hijriDate;
                } else {
                    document.getElementById("hijri-date").innerHTML = "Error fetching date";
                }
            })
            .catch(error => {
                console.error("Error fetching Hijri date:", error);
                document.getElementById("hijri-date").innerHTML = "Failed to load Hijri date";
            });
    }
    
    // Call the function when the page loads
    updateHijriDate();
    
    

    function updateDateTime() {
        let now = new Date();
        let options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        let currentTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
        let currentDate = now.toLocaleDateString('en-US', options);
        
        document.getElementById("current-date").innerHTML = currentDate;
        document.getElementById("current-time").innerHTML = currentTime;
    }
    
    setInterval(updateDateTime, 1000); // Update time every second
    

    // Fetch and display prayer times when a city is selected
    cityDropdown.addEventListener("change", function () {
        let selectedCity = this.value;

        if (selectedCity) {
            let url = `https://api.aladhan.com/v1/timingsByCity?city=${selectedCity}&country=India&method=2&school=1`;

            fetch(url)
                .then(response => response.json())
                .then(data => {
                    if (data.code === 200) {
                        let timings = data.data.timings;
                        prayerTimesDiv.innerHTML = `
                            <h2>Namaz Timings for ${selectedCity}</h2>
                            <ul>
                                <li><strong>Fajr:</strong> ${convertTo12Hour(timings.Fajr)}</li>
                                <li><strong>Dhuhr:</strong> ${convertTo12Hour(timings.Dhuhr)}</li>
                                <li><strong>Asr:</strong> ${convertTo12Hour(timings.Asr)}</li>
                                <li><strong>Maghrib:</strong> ${convertTo12Hour(timings.Maghrib)}</li>
                                <li><strong>Isha:</strong> ${convertTo12Hour(timings.Isha)}</li>
                            </ul>
                        `;
                    } else {
                        prayerTimesDiv.innerHTML = "<p>Could not fetch Namaz timings. Please try again.</p>";
                    }
                })
                .catch(error => console.error("Error fetching prayer times:", error));
        }
    });
});
