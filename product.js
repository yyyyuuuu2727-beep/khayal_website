(() => {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id") || "daily";
  const product = KHAYAL_PRODUCTS[productId] || KHAYAL_PRODUCTS.daily;
  const byId = (id) => document.getElementById(id);
  const formatDZD = (amount) => `${new Intl.NumberFormat("ar-DZ").format(amount)} دج`;
  const priceKnown = Number.isFinite(product.price) && product.price > 0;

  byId("product-name").textContent = product.name;
  document.title = `${product.name} | متجر خيال للعبايات`;
  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) metaDescription.content = `${product.name} - التفاصيل والسعر والمقاسات وطلب العباية من متجر خيال في الجزائر.`;
  byId("product-description").textContent = product.description;
  byId("product-sizes").textContent = product.sizes;
  byId("product-image").src = product.image;
  byId("product-image").alt = product.name;
  byId("product-price").textContent = priceKnown ? formatDZD(product.price) : "السعر يُضاف لاحقاً";
  byId("unit-price").value = priceKnown ? formatDZD(product.price) : "يُحدّد لاحقاً";
  byId("summary-unit").textContent = priceKnown ? formatDZD(product.price) : "يُحدّد لاحقاً";

  // السلة التجريبية تحفظ العناصر على نفس الجهاز والمتصفح فقط.
  byId("add-to-cart").addEventListener("click", () => {
    const cart = JSON.parse(localStorage.getItem("khayalCart") || "[]");
    const existing = cart.find((item) => item.id === productId);
    if (existing) existing.quantity += 1;
    else cart.push({ id: productId, name: product.name, price: product.price, quantity: 1 });
    localStorage.setItem("khayalCart", JSON.stringify(cart));
    byId("cart-feedback").textContent = "تمت إضافة المنتج إلى سلة تجريبية على هذا الجهاز.";
  });

  const wilayaSelect = byId("wilaya");
  const communeSelect = byId("commune");
  const quantityInput = byId("quantity");
  let wilayaData = [];

  function updateSummary() {
    const quantity = Math.max(1, Number.parseInt(quantityInput.value, 10) || 1);
    byId("summary-quantity").textContent = quantity;
    const selectedCode = wilayaSelect.value;
    const shipping = selectedCode ? KHAYAL_SHIPPING_RATES[selectedCode] : null;
    byId("summary-shipping").textContent =
      Number.isFinite(shipping) ? formatDZD(shipping) : (selectedCode ? "يُحدّد لاحقاً" : "اختاري الولاية");

    if (priceKnown && Number.isFinite(shipping)) {
      byId("summary-total").textContent = formatDZD((product.price * quantity) + shipping);
    } else {
      byId("summary-total").textContent = "يُحدّد لاحقاً";
    }
  }

  function fillCommunes(selectedWilaya) {
    communeSelect.innerHTML = '<option value="">اختاري البلدية</option>';
    if (!selectedWilaya) {
      communeSelect.disabled = true;
      return;
    }
    selectedWilaya.communes.forEach((commune) => {
      const option = document.createElement("option");
      option.value = commune.name;
      option.textContent = commune.name;
      communeSelect.appendChild(option);
    });
    communeSelect.disabled = false;
  }

  fetch("https://raw.githubusercontent.com/islam-re/Algeria-wilayas/main/json/wilaya-commune/wilaya-commune-arabic.json")
    .then((response) => {
      if (!response.ok) throw new Error("تعذّر تحميل بيانات الولايات");
      return response.json();
    })
    .then((data) => {
      const totalCommunes = data.reduce((sum, wilaya) => sum + wilaya.communes.length, 0);
      if (data.length !== 69 || totalCommunes !== 1541) {
        throw new Error("بيانات التقسيم الإداري غير مكتملة");
      }
      wilayaData = data;
      data.forEach((wilaya) => {
        const option = document.createElement("option");
        option.value = String(wilaya.code).padStart(2, "0");
        option.textContent = `${String(wilaya.code).padStart(2, "0")} - ${wilaya.name}`;
        wilayaSelect.appendChild(option);
      });
    })
    .catch(() => {
      wilayaSelect.innerHTML = '<option value="">تعذّر تحميل القائمة — تحققي من اتصال الإنترنت</option>';
      wilayaSelect.disabled = true;
      communeSelect.innerHTML = '<option value="">قائمة البلديات غير متاحة</option>';
    });

  wilayaSelect.addEventListener("change", () => {
    const chosen = wilayaData.find((item) => String(item.code).padStart(2, "0") === wilayaSelect.value);
    fillCommunes(chosen);
    updateSummary();
  });
  quantityInput.addEventListener("input", updateSummary);

  byId("order-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const feedback = byId("form-feedback");
    if (!priceKnown) {
      feedback.textContent = "لا يمكن تأكيد الطلب بعد: يجب أولاً إدخال سعر المنتج في ملف products.js.";
      return;
    }
    if (!Object.hasOwn(KHAYAL_SHIPPING_RATES, wilayaSelect.value) ||
        !Number.isFinite(KHAYAL_SHIPPING_RATES[wilayaSelect.value])) {
      feedback.textContent = "يجب تحديد سعر التوصيل لهذه الولاية أولاً في ملف products.js.";
      return;
    }
    feedback.textContent = "النموذج جاهز للعرض التجريبي. لتلقي الطلبات فعلياً، يجب ربطه بخدمة أو قاعدة بيانات.";
  });

  updateSummary();
})();
