//Data 
var listings = [];
//Status names. The status number is the position in this array.
var statusNames = ["Draft", "Active", "Under offer", "Sold"];
// This remembers which listing we are editing 
var editingId = null;
//Saving and loading
//localStorage keeps the data even after the page is refreshed
function saveData() {
  localStorage.setItem("listings", JSON.stringify(listings));
}
function loadData() {
  var saved = localStorage.getItem("listings");
  if (saved !== null) {
    listings = JSON.parse(saved);
  } else {
    // First time: add some sample listings
    listings = [
      { id: 1, title: "3 BHK flat near park", category: "Apartment", city: "Ludhiana", price: 8500000, area: 1650, bedrooms: 3, phone: "9876500011", status: 1 },
      { id: 2, title: "Corner house with garden", category: "House", city: "Jalandhar", price: 15800000, area: 2800, bedrooms: 4, phone: "9876500022", status: 2 },
      { id: 3, title: "Plot in new colony", category: "Plot", city: "Amritsar", price: 4200000, area: 1800, bedrooms: 0, phone: "9876500033", status: 0 }
    ];
    saveData();
  }
}
//Small helper functions 
function formatPrice(price) {
  return "₹" + Number(price).toLocaleString("en-IN");
}
//Stops user text from being treated as HTML
function cleanText(text) {
  var div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
//Dashboard 
function showSummary() {
  var counts = [0, 0, 0, 0]; 
  var totalValue = 0;
  for (var i = 0; i < listings.length; i++) {
    var status = Number(listings[i].status);
    counts[status] = counts[status] + 1;
    if (status === 1 || status === 2) {
      totalValue = totalValue + Number(listings[i].price);
    }
  }
 document.getElementById("totalCount").textContent = listings.length;
  document.getElementById("draftCount").textContent = counts[0];
  document.getElementById("activeCount").textContent = counts[1];
  document.getElementById("offerCount").textContent = counts[2];
  document.getElementById("soldCount").textContent = counts[3];
  document.getElementById("totalValue").textContent = formatPrice(totalValue);
}
//Showing the listings (with search and filters) 
function showListings() {
  var searchText = document.getElementById("searchBox").value.toLowerCase();
  var categoryChoice = document.getElementById("filterCategory").value;
  var statusChoice = document.getElementById("filterStatus").value;
  var minText = document.getElementById("minPrice").value;
  var maxText = document.getElementById("maxPrice").value;
  var minPrice = minText === "" ? null : Number(minText);
  var maxPrice = maxText === "" ? null : Number(maxText);
// Warn if the range is the wrong way round
  var rangeError = document.getElementById("priceRangeError");
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    rangeError.textContent = "Min price cannot be more than max price.";
  } else {
    rangeError.textContent = "";
  }
  var html = "";
  var shown = 0;
  for (var i = 0; i < listings.length; i++) {
    var item = listings[i];
    //Check each filter If one fails,skip this listing
    var text = (item.title + " " + item.city).toLowerCase();
    if (searchText !== "" && text.indexOf(searchText) === -1) {
      continue;
    }
    if (categoryChoice !== "All" && item.category !== categoryChoice) {
      continue;
    }
    if (statusChoice !== "All" && String(item.status) !== statusChoice) {
      continue;
    }
    if (minPrice !== null && Number(item.price) < minPrice) {
      continue;
    }
    if (maxPrice !== null && Number(item.price) > maxPrice) {
      continue;
    }
    shown = shown + 1;
    //card for this listing
    html = html + '<div class="card">';
    html = html + '<span class="badge status' + item.status + '">' + statusNames[item.status] + '</span>';
    //progress bar
    var percent = (Number(item.status) + 1) * 25;
    html = html + '<div class="progress"><div class="progress-fill status' + item.status + '" style="width:' + percent + '%"></div></div>';
    html = html + '<p class="stage">Stage ' + (Number(item.status) + 1) + ' of 4</p>';
    html = html + '<h3>' + cleanText(item.title) + '</h3>';
    html = html + '<p class="price">' + formatPrice(item.price) + '</p>';
    html = html + '<p>' + item.category + ' in ' + cleanText(item.city) + '</p>';
    html = html + '<p>' + item.area + ' sq ft, ' + item.bedrooms + ' bedrooms</p>';
    html = html + '<p>Agent: ' + cleanText(item.phone) + '</p>';
    //Dropdown to change the status
    html = html + '<p>Status: <select onchange="changeStatus(' + item.id + ', this.value)">';
    for (var s = 0; s < statusNames.length; s++) {
      var selected = "";
      if (s === Number(item.status)) {
        selected = " selected";
      }
      html = html + '<option value="' + s + '"' + selected + '>' + statusNames[s] + '</option>';
    }
    html = html + '</select></p>';

    html = html + '<button onclick="editListing(' + item.id + ')">Edit</button> ';
    html = html + '<button class="delete" onclick="deleteListing(' + item.id + ')">Delete</button>';
    html = html + '</div>';
  }
  if (shown === 0) {
    html = "<p>No listings found.</p>";
  }
  document.getElementById("listings").innerHTML = html;
  document.getElementById("resultCount").textContent = "Showing " + shown + " of " + listings.length + " listings";
}
//Update both the summary and the list together
function refreshPage() {
  showSummary();
  showListings();
}
//Messages 
var messageTimer = null;
//type can be "success", "error" or "info". The bar hides itself after 4 seconds.
function showMessage(text, type) {
  var box = document.getElementById("message");
  box.textContent = text;
  box.className = "message " + type;

  clearTimeout(messageTimer);
  messageTimer = setTimeout(function () {
    box.className = "message";
    box.textContent = "";
  }, 4000);
}
// Field errors
var fieldNames = ["title", "city", "price", "area", "bedrooms", "phone"];
//Remove all red error texts and borders
function clearErrors() {
  for (var i = 0; i < fieldNames.length; i++) {
    document.getElementById(fieldNames[i] + "Error").textContent = "";
    document.getElementById(fieldNames[i]).classList.remove("invalid");
  }
}
// Show an error under one field and turn its border red
function setError(field, text) {
  document.getElementById(field + "Error").textContent = text;
  document.getElementById(field).classList.add("invalid");
}
//Status tracking 
function changeStatus(id, newStatus) {
  var title = "";
  for (var i = 0; i < listings.length; i++) {
    if (listings[i].id === id) {
      listings[i].status = Number(newStatus);
      title = listings[i].title;
    }
  }
  saveData();
  refreshPage();
  showMessage('Status of "' + title + '" changed to ' + statusNames[newStatus] + '.', "success");
}
//Add / update form 
function resetForm() {
  document.getElementById("listingForm").reset();
  clearErrors();
  document.getElementById("formTitle").textContent = "Add a listing";
  document.getElementById("saveBtn").textContent = "Add listing";
  editingId = null;
}
function saveListing(event) {
  event.preventDefault(); // stop the page from reloading
  var title = document.getElementById("title").value.trim();
  var category = document.getElementById("category").value;
  var city = document.getElementById("city").value.trim();
  var price = document.getElementById("price").value;
  var area = document.getElementById("area").value;
  var bedrooms = document.getElementById("bedrooms").value;
  var phone = document.getElementById("phone").value.trim();
  var status = document.getElementById("status").value;
  clearErrors();
  var errors = 0; // counts how many problems we find
  // Title: required, 3 to 60 characters
  if (title === "") {
    setError("title", "Title is required.");
    errors++;
  } else if (title.length < 3) {
    setError("title", "Title must be at least 3 characters.");
    errors++;
  } else if (title.length > 60) {
    setError("title", "Title can be at most 60 characters.");
    errors++;
  }
// City: required, letters and spaces only
 if (city === "") {
    setError("city", "City is required.");
    errors++;
  } else if (!/^[A-Za-z ]+$/.test(city)) {
    setError("city", "City can only have letters and spaces.");
    errors++;
  }
  // Price: required, a number above 0
  if (price === "") {
    setError("price", "Price is required.");
    errors++;
  } else if (isNaN(price) || Number(price) <= 0) {
    setError("price", "Price must be a number greater than 0.");
    errors++;
  } else if (Number(price) > 1000000000) {
    setError("price", "Price is too large (maximum is ₹100 crore).");
    errors++;
  }
  // Area: required, a number above 0
  if (area === "") {
    setError("area", "Area is required.");
    errors++;
  } else if (isNaN(area) || Number(area) <= 0) {
    setError("area", "Area must be a number greater than 0.");
    errors++;
  } else if (Number(area) > 1000000) {
    setError("area", "Area is too large (maximum is 10,00,000 sq ft).");
    errors++;
  }
  // Bedrooms: optional, but if given it must be a whole number from 0 to 20
  if (bedrooms !== "") {
    if (Number(bedrooms) < 0 || Number(bedrooms) > 20 || Number(bedrooms) % 1 !== 0) {
      setError("bedrooms", "Bedrooms must be a whole number from 0 to 20.");
      errors++;
    }
  } else {
    bedrooms = 0;
  }
  // Phone: exactly 10 digits, starting with 6, 7, 8 or 9
  if (phone === "") {
    setError("phone", "Phone number is required.");
    errors++;
  } else if (!/^[6-9][0-9]{9}$/.test(phone)) {
    setError("phone", "Enter a 10-digit mobile number starting with 6, 7, 8 or 9.");
    errors++;
  }
// Duplicate check: same title and city already exists
  if (title !== "" && city !== "") {
    for (var i = 0; i < listings.length; i++) {
      var sameTitle = listings[i].title.toLowerCase() === title.toLowerCase();
      var sameCity = listings[i].city.toLowerCase() === city.toLowerCase();
      if (sameTitle && sameCity && listings[i].id !== editingId) {
        setError("title", "A listing with this title in this city already exists.");
        errors++;
        break;
      }
    }
  }
  // If there is any error, stop here and tell the user
  if (errors > 0) {
    showMessage("Please fix the " + errors + " problem(s) shown in red.", "error");
    document.querySelector(".invalid").focus(); // move the cursor to the first problem
    return;
  }
  if (editingId === null) {
    // Adding a new listing
    var newListing = {
      id: Date.now(), // a unique number based on the time
      title: title,
      category: category,
      city: city,
      price: Number(price),
      area: Number(area),
      bedrooms: Number(bedrooms),
      phone: phone,
      status: Number(status)
    };
    listings.push(newListing);
    showMessage('Listing "' + title + '" was added successfully.', "success");
  } else {
    // Updating an existing listing
    for (var k = 0; k < listings.length; k++) {
      if (listings[k].id === editingId) {
        listings[k].title = title;
        listings[k].category = category;
        listings[k].city = city;
        listings[k].price = Number(price);
        listings[k].area = Number(area);
        listings[k].bedrooms = Number(bedrooms);
        listings[k].phone = phone;
        listings[k].status = Number(status);
      }
    }
    showMessage('Listing "' + title + '" was updated successfully.', "success");
  }
  saveData();
  resetForm();
  refreshPage();
}
// Fill the form with the listing's details so it can be updated
function editListing(id) {
  for (var i = 0; i < listings.length; i++) {
    if (listings[i].id === id) {
      document.getElementById("title").value = listings[i].title;
      document.getElementById("category").value = listings[i].category;
      document.getElementById("city").value = listings[i].city;
      document.getElementById("price").value = listings[i].price;
      document.getElementById("area").value = listings[i].area;
      document.getElementById("bedrooms").value = listings[i].bedrooms;
      document.getElementById("phone").value = listings[i].phone;
      document.getElementById("status").value = listings[i].status;
    }
  }
  editingId = id;
  clearErrors();
  document.getElementById("formTitle").textContent = "Update listing";
  document.getElementById("saveBtn").textContent = "Save changes";
  showMessage("Editing a listing. Change the details and click Save changes.", "info");
  window.scrollTo(0, 0); // go back to the top where the form is
}
function deleteListing(id) {
  var sure = confirm("Do you want to delete this listing?");
  if (sure === false) {
    return;
  }
var remaining = [];
var deletedTitle = "";
for (var i = 0; i < listings.length; i++) {
  if (listings[i].id !== id) {
      remaining.push(listings[i]);
    } else {
      deletedTitle = listings[i].title;
    }
  }
  listings = remaining;
//If we were editing this listing, clear the form
  if (editingId === id) {
    resetForm();
  }
saveData();
  refreshPage();
  showMessage('Listing "' + deletedTitle + '" was deleted.', "success");
}
//Filters 
function clearFilters() {
  document.getElementById("searchBox").value = "";
  document.getElementById("filterCategory").value = "All";
  document.getElementById("filterStatus").value = "All";
  document.getElementById("minPrice").value = "";
  document.getElementById("maxPrice").value = "";
  showListings();
}
//Connect everything to the page
document.getElementById("listingForm").addEventListener("submit", saveListing);
document.getElementById("cancelBtn").addEventListener("click", resetForm);
document.getElementById("clearBtn").addEventListener("click", clearFilters);
document.getElementById("searchBox").addEventListener("input", showListings);
document.getElementById("filterCategory").addEventListener("change", showListings);
document.getElementById("filterStatus").addEventListener("change", showListings);
document.getElementById("minPrice").addEventListener("input", showListings);
document.getElementById("maxPrice").addEventListener("input", showListings);
document.getElementById("listingForm").addEventListener("submit", saveListing);
document.getElementById("cancelBtn").addEventListener("click", resetForm);
document.getElementById("clearBtn").addEventListener("click", clearFilters);
document.getElementById("searchBox").addEventListener("input", showListings);
//When the user starts typing in a field, removes its error
for (var f = 0; f < fieldNames.length; f++) {
  document.getElementById(fieldNames[f]).addEventListener("input", function () {
    this.classList.remove("invalid");
    document.getElementById(this.id + "Error").textContent = "";
  });
  }
//EMI calculator 
//EMI = P x r x (1+r)^n / ((1+r)^n - 1)
//P=loan amount,r=monthly interest rate,n = number of months
function calculateEMI() {
  var price = Number(document.getElementById("emiPrice").value);
  var down = Number(document.getElementById("emiDown").value);
  var rate = Number(document.getElementById("emiRate").value);
  var years = Number(document.getElementById("emiYears").value);
  var result = document.getElementById("emiResult");
  if (price <= 0) {
    showMessage("Enter a property price greater than 0.", "error");
    return;
  }
  if (down < 0 || down >= 100) {
    showMessage("Down payment must be from 0 to less than 100 percent.", "error");
    return;
  }
  if (rate < 0 || years <= 0) {
    showMessage("Enter a valid interest rate and loan duration.", "error");
    return;
  }
  var loan = price - (price * down / 100);
  var months = years * 12;
  var monthlyRate = rate / 12 / 100;
  var emi;
  if (monthlyRate === 0) {
    emi = loan / months; // no interest
  } else {
    var power = Math.pow(1 + monthlyRate, months);
    emi = loan * monthlyRate * power / (power - 1);
  }
  var totalPayable = emi * months;
  var totalInterest = totalPayable - loan;
  result.textContent = "Monthly EMI: " + formatPrice(Math.round(emi)) +
    " | Loan amount: " + formatPrice(Math.round(loan)) +
    " | Total interest: " + formatPrice(Math.round(totalInterest));
}
// Starts the page
loadData();
refreshPage();
