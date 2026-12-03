/**
 * MACC CHARGE – Master JavaScript
 * Handles navigation, product filtering, accordions, interactive calculators,
 * modal triggers, and form workflows.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky Navigation Scroll Effect & Active Section Tracker
  const header = document.querySelector('.site-header');
  const homeLink = document.querySelector('.nav-links-minimal a[href="#hero"]');
  const productsLink = document.querySelector('.nav-links-minimal a[href="#products-section"]');
  const aboutLink = document.querySelector('.nav-links-minimal a[href="#about-us"]');
  const appsLink = document.querySelector('.nav-links-minimal a[href="#applications"]');
  const servicesLink = document.querySelector('.nav-links-minimal a[href="#services"]');
  const mobileHomeLink = document.querySelector('.mobile-nav-drawer a[href="#hero"]');
  const mobileProductsLink = document.querySelector('.mobile-nav-drawer a[href="#products-section"]');
  const mobileAboutLink = document.querySelector('.mobile-nav-drawer a[href="#about-us"]');
  const mobileAppsLink = document.querySelector('.mobile-nav-drawer a[href="#applications"]');
  const mobileServicesLink = document.querySelector('.mobile-nav-drawer a[href="#services"]');
  const aboutSection = document.getElementById('about-us');
  const productsSection = document.getElementById('products-section');
  const appsSection = document.getElementById('applications');
  const servicesSection = document.getElementById('services');

  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Dynamic scrollspy for in-page sections on home page
    if (aboutSection || productsSection || appsSection || servicesSection) {
      const aboutRect = aboutSection ? aboutSection.getBoundingClientRect() : null;
      const productsRect = productsSection ? productsSection.getBoundingClientRect() : null;
      const appsRect = appsSection ? appsSection.getBoundingClientRect() : null;
      const servicesRect = servicesSection ? servicesSection.getBoundingClientRect() : null;

      const inAbout = aboutRect && aboutRect.top <= 140 && aboutRect.bottom >= 140;
      const inProducts = productsRect && productsRect.top <= 140 && productsRect.bottom >= 140;
      const inApps = appsRect && appsRect.top <= 140 && appsRect.bottom >= 140;
      const inServices = servicesRect && servicesRect.top <= 140 && servicesRect.bottom >= 140;

      const setActive = (activeLink, activeMobileLink) => {
        [homeLink, productsLink, aboutLink, appsLink, servicesLink].forEach(l => l && l.classList.remove('active'));
        [mobileHomeLink, mobileProductsLink, mobileAboutLink, mobileAppsLink, mobileServicesLink].forEach(l => l && l.classList.remove('active'));
        if (activeLink) activeLink.classList.add('active');
        if (activeMobileLink) activeMobileLink.classList.add('active');
      };

      if (inServices) {
        setActive(servicesLink, mobileServicesLink);
      } else if (inApps) {
        setActive(appsLink, mobileAppsLink);
      } else if (inProducts) {
        setActive(productsLink, mobileProductsLink);
      } else if (inAbout) {
        setActive(aboutLink, mobileAboutLink);
      } else if (window.scrollY < 300) {
        setActive(homeLink, mobileHomeLink);
      } else {
        setActive(null, null);
      }
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 2. Mobile Drawer Toggle
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileDrawer = document.querySelector('.mobile-nav-drawer');
  let mobileBackdrop = null;

  function closeMobileMenu() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('active');
    if (mobileToggle) {
      mobileToggle.classList.remove('active');
      mobileToggle.setAttribute('aria-expanded', 'false');
    }
    if (mobileBackdrop) mobileBackdrop.classList.remove('active');
    document.body.classList.remove('no-scroll');
  }

  if (mobileToggle && mobileDrawer) {
    mobileBackdrop = document.createElement('div');
    mobileBackdrop.className = 'mobile-nav-backdrop';
    mobileBackdrop.setAttribute('aria-hidden', 'true');
    document.body.appendChild(mobileBackdrop);

    mobileToggle.setAttribute('aria-expanded', 'false');

    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !mobileDrawer.classList.contains('active');
      if (willOpen) {
        mobileDrawer.classList.add('active');
        mobileToggle.classList.add('active');
        mobileToggle.setAttribute('aria-expanded', 'true');
        mobileBackdrop.classList.add('active');
        document.body.classList.add('no-scroll');
      } else {
        closeMobileMenu();
      }
    });

    mobileBackdrop.addEventListener('click', closeMobileMenu);

    // Close when clicking mobile links
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('active')) {
        closeMobileMenu();
      }
    });
  }

  // 3. Smooth-Scroll & Auto-Close Handler for All In-Page Anchor Links (#about-us, #applications, #partnership-application, #hero)
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#' || href === '') return;
      const targetEl = document.querySelector(href);
      if (targetEl) {
        e.preventDefault();

        // Ensure mobile drawer closes immediately if open
        if (mobileDrawer && mobileDrawer.classList.contains('active')) {
          closeMobileMenu();
        }

        const navHeight = header ? header.offsetHeight : 74;
        const targetTop = targetEl.getBoundingClientRect().top + window.pageYOffset - navHeight - 10;

        window.scrollTo({
          top: targetTop,
          behavior: 'smooth'
        });

        if (history.pushState) {
          history.pushState(null, null, href);
        }
      }
    });
  });

  // Handle incoming hash link smooth scrolling on load (e.g. from index.html#about-us)
  if (window.location.hash) {
    try {
      const cleanHash = window.location.hash.split('?')[0];
      const hashEl = document.querySelector(cleanHash);
      if (hashEl) {
        setTimeout(() => {
          const navHeight = header ? header.offsetHeight : 74;
          const targetTop = hashEl.getBoundingClientRect().top + window.pageYOffset - navHeight - 15;
          window.scrollTo({
            top: targetTop,
            behavior: 'smooth'
          });
        }, 150);
      }
    } catch (err) {
      console.warn('Invalid hash selector:', window.location.hash);
    }
  }

  // 3. Product Catalog Category Filtering
  const filterButtons = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');

  if (filterButtons.length && productCards.length) {
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        productCards.forEach(card => {
          if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
            card.style.display = 'flex';
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            }, 10);
          } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(15px)';
            setTimeout(() => {
              card.style.display = 'none';
            }, 250);
          }
        });
      });
    });
  }

  // 4. Why Choose MACC CHARGE – Interactive Accordion & Dynamic Visual
  const accordionItems = document.querySelectorAll('.accordion-item');
  const previewImage = document.getElementById('whyPreviewImg');

  const accordionPhotos = [
    'images/hero/hero-bg.jpg',               // 1. End-to-End Solutions
    'images/products/macc-hyper-360.jpg',    // 2. DC & AC Charging
    'images/cpo/cpo-telemetry.svg',          // 3. CPO Network Operations
    'images/about/tile-2.svg',               // 4. Technical Installation
    'images/solutions/sol-infrastructure.svg' // 5. Strategic Partnerships
  ];

  if (accordionItems.length) {
    accordionItems.forEach((item, index) => {
      const trigger = item.querySelector('.accordion-trigger');
      trigger.addEventListener('click', () => {
        const isActive = item.classList.contains('active');

        // Close all items
        accordionItems.forEach(i => i.classList.remove('active'));

        // Toggle clicked item
        if (!isActive) {
          item.classList.add('active');
          if (previewImage && accordionPhotos[index]) {
            previewImage.style.opacity = '0.4';
            setTimeout(() => {
              previewImage.src = accordionPhotos[index];
              previewImage.style.opacity = '1';
            }, 150);
          }
        }
      });
    });
  }

  // 6. Partnership Section – Track Tab Switcher
  const formTabBtns = document.querySelectorAll('.form-tab-btn');
  const partnerCategoryInput = document.getElementById('partnerCategory');
  const partnerRoleSelect = document.getElementById('partnerRole');
  const partnerRoleLabel = document.getElementById('partnerRoleLabel');
  const powerSanctionGroup = document.getElementById('powerSanctionGroup');
  const yourBackgroundGroup = document.getElementById('yourBackgroundGroup');

  const partnerRoleOptions = {
    host: {
      label: 'Organization / Business Type *',
      placeholder: 'Select Organization / Business Type',
      options: [
        'Restaurant / Cafe / Food Court',
        'Hotel',
        'Retail',
        'Resort',
        'Residential',
        'Vacant Land',
        'Other'
      ]
    },
    cpo: {
      label: 'Partnership Model *',
      placeholder: 'Select Partnership Model',
      options: [
        'FOCO Model (Franchise Owned Company Operated)',
        'Co-Investment & Revenue Share',
        'Full Station Setup & 24/7 Management (Turnkey EPC & NOC)',
        'Dedicated Fleet Charging Depot',
        'Custom Joint Venture'
      ]
    }
  };

  function updatePartnerDropdown(key) {
    const config = partnerRoleOptions[key];
    if (!config || !partnerRoleSelect) return;
    if (partnerRoleLabel) partnerRoleLabel.textContent = config.label;
    
    partnerRoleSelect.innerHTML = `<option value="" disabled selected>${config.placeholder}</option>` +
      config.options.map(opt => `<option value="${opt}">${opt}</option>`).join('');
  }

  const cityLocationLabel = document.getElementById('cityLocationLabel');
  const cityLocationInput = document.getElementById('cityLocation');
  const yourBackgroundSelect = document.getElementById('yourBackground');

  function applyPartnerTabState(tabType) {
    if (partnerCategoryInput) partnerCategoryInput.value = tabType;

    if (tabType === 'cpo') {
      updatePartnerDropdown('cpo');
      if (powerSanctionGroup) powerSanctionGroup.style.display = 'none';
      if (yourBackgroundGroup) yourBackgroundGroup.style.display = 'block';
      if (yourBackgroundSelect) yourBackgroundSelect.required = true;
      if (cityLocationLabel) cityLocationLabel.textContent = 'City *';
      if (cityLocationInput) cityLocationInput.placeholder = '';
    } else {
      updatePartnerDropdown('host');
      if (powerSanctionGroup) powerSanctionGroup.style.display = 'block';
      if (yourBackgroundGroup) yourBackgroundGroup.style.display = 'none';
      if (yourBackgroundSelect) yourBackgroundSelect.required = false;
      if (cityLocationLabel) cityLocationLabel.textContent = 'Location / City / Highway *';
      if (cityLocationInput) cityLocationInput.placeholder = '';
    }
  }

  if (formTabBtns.length) {
    formTabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        formTabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const tabType = btn.getAttribute('data-tab') || 'host';
        applyPartnerTabState(tabType);
      });
    });
    // Auto-select tab and highlight from URL parameter (e.g. ?tab=host or ?tab=cpo&product=...#partnership-application)
    function checkUrlForPartnerTab() {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      const modelParam = params.get('model');
      const productParam = params.get('product');
      const hash = window.location.hash;

      let targetTab = null;
      if (tabParam === 'host' || hash.includes('tab=host')) {
        targetTab = 'host';
      } else if (tabParam === 'cpo' || tabParam === 'franchise' || hash.includes('tab=cpo') || hash.includes('tab=franchise') || productParam) {
        targetTab = 'cpo';
      }

      if (targetTab) {
        const targetBtn = document.querySelector(`.form-tab-btn[data-tab="${targetTab}"]`);
        if (targetBtn) {
          targetBtn.click();
          // Highlight the selected tab briefly
          targetBtn.style.transition = 'all 0.3s ease';
          targetBtn.style.boxShadow = '0 0 0 4px rgba(227, 38, 54, 0.25)';
          setTimeout(() => {
            targetBtn.style.boxShadow = '';
          }, 2000);
        }

        // If a specific partnership model was targeted, pre-select it in the dropdown
        if (targetTab === 'cpo' && partnerRoleSelect) {
          if (modelParam === 'foco') {
            partnerRoleSelect.value = 'FOCO Model (Franchise Owned Company Operated)';
          } else if (modelParam === 'turnkey') {
            partnerRoleSelect.value = 'Full Station Setup & 24/7 Management (Turnkey EPC & NOC)';
          }
        }
      }

      if (productParam) {
        const projectMsgField = document.getElementById('projectMessage');
        if (projectMsgField) {
          projectMsgField.value = `Interested in enquiring about: ${productParam}`;
        }
        const partnerSection = document.getElementById('partnership-application');
        if (partnerSection) {
          setTimeout(() => {
            const navHeight = header ? header.offsetHeight : 74;
            const targetTop = partnerSection.getBoundingClientRect().top + window.pageYOffset - navHeight - 15;
            window.scrollTo({
              top: targetTop,
              behavior: 'smooth'
            });
          }, 120);
        }
      }
    }

    checkUrlForPartnerTab();
    window.addEventListener('hashchange', checkUrlForPartnerTab);

    // In-page jump buttons from Participation Model cards to Partnership Application
    document.querySelectorAll('.partner-jump-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const tabKey = btn.getAttribute('data-partner-tab');
        const modelVal = btn.getAttribute('data-partner-model');

        const targetTabBtn = document.querySelector(`.form-tab-btn[data-tab="${tabKey}"]`);
        if (targetTabBtn) {
          targetTabBtn.click();
          targetTabBtn.style.transition = 'all 0.3s ease';
          targetTabBtn.style.boxShadow = '0 0 0 4px rgba(227, 38, 54, 0.25)';
          setTimeout(() => {
            targetTabBtn.style.boxShadow = '';
          }, 2000);
        }

        if (tabKey === 'cpo' && partnerRoleSelect) {
          if (modelVal === 'foco') {
            partnerRoleSelect.value = 'FOCO Model (Franchise Owned Company Operated)';
          } else if (modelVal === 'turnkey') {
            partnerRoleSelect.value = 'Full Station Setup & 24/7 Management (Turnkey EPC & NOC)';
          }
        }

        const partnerSection = document.getElementById('partnership-application');
        if (partnerSection) {
          const navHeight = header ? header.offsetHeight : 74;
          const targetTop = partnerSection.getBoundingClientRect().top + window.pageYOffset - navHeight - 15;
          window.scrollTo({
            top: targetTop,
            behavior: 'smooth'
          });
        }
      });
    });
  }

  // 7. Technical Specifications Database & Modal Viewer
  const productSpecsData = {
    'dc-360': {
      title: 'MACC Hyper DC Fast Charger (360 kW)',
      category: 'HIGHWAY FLAGSHIP • MAX 360 KW',
      image: 'images/products/macc-hyper-360.jpg?v=3',
      specs: [
        { label: 'Rated Power', value: '360 kW DC' },
        { label: 'Output Range', value: '200V – 1,000V DC (250A Max)' },
        { label: 'Input Supply', value: '415V AC ± 10%, 50 Hz' },
        { label: 'Efficiency / PF', value: '≥ 94.5% | > 0.99 PF' },
        { label: 'Protection & HMI', value: 'IP54 | 9.7" Touchscreen' },
        { label: 'Cable Length', value: '6m tethered cables' },
        { label: 'Operating Temp', value: '-10°C to +50°C (up to 2,000m altitude)' },
        { label: 'Dimensions & Weight', value: '800 × 900 × 2080 mm, ~550 kg (Painted MS, Powder Coated)' },
        { label: 'Connectivity & Auth', value: 'OCPP 1.6J, Modbus TCP, Ethernet, 3G/4G, RFID (offline/online)' },
        { label: 'Safety & Standards', value: 'MCCB, Fuse, SPD, Earth Fault Relay, IEC 61851-1/23/24, ISO 15118, GB/T 27930-2015' }
      ]
    },
    'dc-240': {
      title: 'MACC Hyper DC Fast Charger (360 kW)',
      category: 'HIGHWAY FLAGSHIP • MAX 360 KW',
      image: 'images/products/macc-hyper-360.jpg?v=3',
      specs: [
        { label: 'Rated Power', value: '360 kW DC' },
        { label: 'Output Range', value: '200V – 1,000V DC (250A Max)' },
        { label: 'Input Supply', value: '415V AC ± 10%, 50 Hz' },
        { label: 'Efficiency / PF', value: '≥ 94.5% | > 0.99 PF' },
        { label: 'Protection & HMI', value: 'IP54 | 9.7" Touchscreen' },
        { label: 'Cable Length', value: '6m tethered cables' },
        { label: 'Operating Temp', value: '-10°C to +50°C (up to 2,000m altitude)' },
        { label: 'Dimensions & Weight', value: '800 × 900 × 2080 mm, ~550 kg (Painted MS, Powder Coated)' },
        { label: 'Connectivity & Auth', value: 'OCPP 1.6J, Modbus TCP, Ethernet, 3G/4G, RFID (offline/online)' },
        { label: 'Safety & Standards', value: 'MCCB, Fuse, SPD, Earth Fault Relay, IEC 61851-1/23/24, ISO 15118, GB/T 27930-2015' }
      ]
    },
    'dc-180': {
      title: 'MACC Ultra 180 (180 kW)',
      category: 'EXPRESSWAY POWER',
      image: 'images/products/macc-ultra-180.jpg?v=3',
      specs: [
        { label: 'Rated Power', value: '180 kW DC' },
        { label: 'Output Range', value: '200V – 1,000V DC (250A Max)' },
        { label: 'Input Supply', value: '415V AC ± 10%, 50 Hz' },
        { label: 'Efficiency / PF', value: '≥ 94.5% | > 0.99 PF' },
        { label: 'Protection & HMI', value: 'IP54 | 9.7" Touchscreen' },
        { label: 'Cable Length', value: '6m tethered cables' },
        { label: 'Operating Temp', value: '-10°C to +50°C (up to 2,000m altitude)' },
        { label: 'Dimensions & Weight', value: '800 × 900 × 2080 mm, ~550 kg (Painted MS, Powder Coated)' },
        { label: 'Connectivity & Auth', value: 'OCPP 1.6J, Modbus TCP, Ethernet, 3G/4G, RFID (offline/online)' },
        { label: 'Safety & Standards', value: 'MCCB, Fuse, SPD, Earth Fault Relay, IEC 61851-1/23/24, ISO 15118, GB/T 27930-2015' }
      ]
    },
    'dc-120': {
      title: 'MACC Rapid 120 (120 kW)',
      category: 'COMMERCIAL HUB',
      image: 'images/products/dc-rapid-120.jpg',
      specs: [
        { label: 'Rated Power', value: '120 kW DC' },
        { label: 'Output Range', value: '200V – 1,000V DC (250A Max)' },
        { label: 'Input Supply', value: '415V AC ± 10%, 50 Hz' },
        { label: 'Efficiency / PF', value: '≥ 94.5% | > 0.99 PF' },
        { label: 'Protection & HMI', value: 'IP54 | 9.7" Touchscreen' },
        { label: 'Cable Length', value: '6m tethered cables' },
        { label: 'Operating Temp', value: '-10°C to +50°C (up to 2,000m altitude)' },
        { label: 'Dimensions & Weight', value: '800 × 500 × 1885 mm, ~350 kg (Painted MS, Powder Coated)' },
        { label: 'Connectivity & Auth', value: 'OCPP 1.6J, Modbus TCP, Ethernet, 3G/4G, RFID (offline/online)' },
        { label: 'Safety & Standards', value: 'MCCB, Fuse, SPD, Earth Fault Relay, IEC 61851-1/23/24, ISO 15118 (DIN 70121)' }
      ]
    },
    'dc-60': {
      title: 'MACC Express 60 (60 kW)',
      category: 'URBAN COMMERCIAL',
      image: 'images/products/dc-express-60.jpg',
      specs: [
        { label: 'Rated Power', value: '60 kW DC' },
        { label: 'Output Range', value: '200V – 1,000V DC (150A Max)' },
        { label: 'Input Supply', value: '415V AC ± 10%, 50 Hz' },
        { label: 'Efficiency / PF', value: '≥ 94.5% | > 0.99 PF' },
        { label: 'Protection & HMI', value: 'IP54 | 7" Touchscreen' },
        { label: 'Cable Length', value: '5m tethered cables' },
        { label: 'Operating Temp', value: '-10°C to +50°C (up to 2,000m altitude)' },
        { label: 'Dimensions & Weight', value: '650 × 390 × 2050 mm, ~260 kg (Painted MS, Powder Coated)' },
        { label: 'Connectivity & Auth', value: 'OCPP 1.6J, Modbus TCP, Ethernet, 3G/4G, RFID (offline/online)' },
        { label: 'Safety & Standards', value: 'MCCB, Fuse, SPD, Earth Fault Relay, IEC 61851-1/23/24, ISO 15118 (DIN 70121)' }
      ]
    },
    'dc-30': {
      title: 'MACC Sprint 30 (30 kW)',
      category: 'COMPACT DESTINATION',
      image: 'images/products/macc-dc-fast-charger.jpg',
      specs: [
        { label: 'Rated Power', value: '30 kW DC' },
        { label: 'Connector Standard', value: 'Single or Dual CCS2' },
        { label: 'Mounting Style', value: 'Wallbox or Architectural Pedestal Mount' },
        { label: 'Input Supply', value: '380V – 415V AC 3-Phase' },
        { label: 'Efficiency', value: '> 94.8%' },
        { label: 'Protocol', value: 'OCPP 1.6J Cloud Integration' }
      ]
    },
    'ac-22': {
      title: 'MACC Pro AC 22 (22 kW)',
      category: 'COMMERCIAL 3-PHASE',
      image: 'images/products/ac-pro-22.svg',
      specs: [
        { label: 'Rated Power', value: '22 kW AC (32A, 3-Phase)' },
        { label: 'Connector', value: 'Type 2 Tethered Cable (5m) or Socket' },
        { label: 'Input Supply', value: '400V AC ± 10%, 50 Hz' },
        { label: 'Protection', value: 'IP65 Weatherproof & Dust-Tight / IK08' },
        { label: 'Smart Balancing', value: 'Dynamic Load Management (DLM)' },
        { label: 'Connectivity', value: 'Wi-Fi, Bluetooth 5.0, 4G, Ethernet' }
      ]
    },
    'ac-11': {
      title: 'MACC Duo AC 11 (11 kW)',
      category: 'DUAL COMMERCIAL',
      image: 'images/products/macc-ac-smart-charger-11.jpg?v=2',
      specs: [
        { label: 'Rated Power', value: '11 kW AC' },
        { label: 'Outlets', value: 'Dual Type 2 Sockets' },
        { label: 'Metering', value: 'MID Certified Built-in' },
        { label: 'Input Supply', value: '400V 3-Phase / 230V' },
        { label: 'Enclosure', value: 'IP55 Weatherproof Steel' },
        { label: 'Protocol', value: 'OCPP 1.6J' },
        { label: 'Dimensions & Weight', value: '380 × 240 × 160 mm, ~12 kg' },
        { label: 'Operating Temp', value: '-25°C to +55°C' }
      ]
    },
    'ac-7-4': {
      title: 'MACC Home AC 7.4 (7.4 kW)',
      category: 'SMART RESIDENTIAL',
      image: 'images/products/macc-ac-smart-charger-7-4.jpg?v=2',
      specs: [
        { label: 'Rated Power', value: '7.4 kW AC' },
        { label: 'Connector', value: 'Type 2 Tethered Gun (5m)' },
        { label: 'Input Supply', value: '230V AC, 32A Single-Phase' },
        { label: 'Smart Control', value: 'Wi-Fi + BLE App Control' },
        { label: 'Protection', value: 'IP65 Weatherproof' },
        { label: 'Protocol', value: 'Wi-Fi / BLE / OCPP' },
        { label: 'Efficiency', value: '> 99.0%' },
        { label: 'Dimensions & Weight', value: '320 × 200 × 110 mm, ~4.5 kg' }
      ]
    }
  };

  const specsModal = document.getElementById('specsModal');
  const specsModalBody = document.getElementById('specsModalBody');
  const toast = document.getElementById('toastNotification');

  function formatProductEnquiryLabel(btn, fallbackText = '') {
    const card = btn ? btn.closest('.product-card') : null;
    const modelName = card?.querySelector('.product-model-name')?.textContent?.trim();
    const powerTag = card?.querySelector('.product-power-tag')?.textContent?.trim();
    if (modelName && powerTag) {
      return `${modelName} (${powerTag})`;
    }
    const raw = (fallbackText || btn?.getAttribute('data-product') || '').trim();
    if (!raw) return 'EV Charger';
    if (/\([^)]*kW[^)]*\)/i.test(raw)) return raw;
    const kwMatch = raw.match(/^(.*?)\s+(\d+(?:\.\d+)?\s*kW)$/i);
    if (kwMatch) return `${kwMatch[1].trim()} (${kwMatch[2].trim()})`;
    return raw;
  }

  function enquireAboutProduct(productLabel) {
    const partnerSection = document.getElementById('partnership-application');
    const cpoTabBtn = document.querySelector('.form-tab-btn[data-tab="cpo"]');
    const projectMsgField = document.getElementById('projectMessage');

    if (partnerSection && projectMsgField) {
      if (cpoTabBtn) {
        cpoTabBtn.click();
        cpoTabBtn.style.transition = 'all 0.3s ease';
        cpoTabBtn.style.boxShadow = '0 0 0 4px rgba(227, 38, 54, 0.25)';
        setTimeout(() => {
          cpoTabBtn.style.boxShadow = '';
        }, 2000);
      }

      projectMsgField.value = `Interested in enquiring about: ${productLabel}`;

      const navHeight = header ? header.offsetHeight : 74;
      const targetTop = partnerSection.getBoundingClientRect().top + window.pageYOffset - navHeight - 15;
      window.scrollTo({
        top: targetTop,
        behavior: 'smooth'
      });
    } else {
      window.location.href = `index.html?tab=cpo&product=${encodeURIComponent(productLabel)}#partnership-application`;
    }
  }

  // Open Specs Modal
  document.querySelectorAll('.btn-view-specs').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const modelId = btn.getAttribute('data-model');
      const data = productSpecsData[modelId];

      if (data && specsModal && specsModalBody) {
        let specsRows = data.specs.map(s => `
          <div class="spec-row" style="padding: 0.65rem 0; border-bottom: 1px solid #EAECEF;">
            <span style="color: #64748B; font-size: 0.88rem;">${s.label}</span>
            <span style="font-family: var(--font-mono); font-weight: 600; color: #111827; font-size: 0.88rem; text-align: right;">${s.value}</span>
          </div>
        `).join('');

        specsModalBody.innerHTML = `
          <div style="display: flex; gap: 2rem; align-items: center; margin-bottom: 2rem; flex-wrap: wrap;">
            <div style="width: 140px; height: 160px; background: #F8FAFC; border-radius: 12px; display: flex; align-items: center; justify-content: center; padding: 1rem; border: 1px solid #E2E8F0;">
              <img src="${data.image}" alt="${data.title}" style="max-height: 100%; max-width: 100%; object-fit: contain;">
            </div>
            <div style="flex: 1; min-width: 240px;">
              <span style="display: inline-block; font-family: var(--font-mono); font-size: 0.75rem; font-weight: 700; color: #E32636; text-transform: uppercase; margin-bottom: 0.4rem;">${data.category}</span>
              <h3 style="font-family: var(--font-heading); font-size: 1.4rem; font-weight: 800; color: #111827; margin-bottom: 0.8rem;">${data.title}</h3>
              <div style="display: flex; gap: 0.75rem;">
                <button class="btn btn-primary btn-sm modal-enquire-btn" data-product="${data.title}">Enquire Now</button>
              </div>
            </div>
          </div>
          <h4 style="font-family: var(--font-heading); font-size: 1.05rem; font-weight: 700; color: #111827; margin-bottom: 1rem;">Technical Specifications Matrix</h4>
          <div style="margin-bottom: 2rem;">
            ${specsRows}
          </div>
        `;

        // Wire enquire button inside specs modal to Partnership Application
        const innerEnquireBtn = specsModalBody.querySelector('.modal-enquire-btn');
        if (innerEnquireBtn) {
          innerEnquireBtn.addEventListener('click', () => {
            closeModals();
            enquireAboutProduct(formatProductEnquiryLabel(null, data.title));
          });
        }

        specsModal.classList.add('active');
        document.body.classList.add('no-scroll');
      }
    });
  });

  // Wire all product Enquire buttons directly to Partnership Application ("Become a MACC Charge Partner")
  document.querySelectorAll('.btn-enquire-product').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const productLabel = formatProductEnquiryLabel(btn);
      enquireAboutProduct(productLabel);
    });
  });

  // Close Specs Modal
  function closeModals() {
    if (specsModal) {
      specsModal.classList.remove('active');
    }
    document.body.classList.remove('no-scroll');
  }

  if (specsModal) {
    specsModal.addEventListener('click', (e) => {
      if (e.target === specsModal || e.target.closest('.modal-close-btn')) {
        closeModals();
      }
    });
  }

  // 8. Toast Feedback Trigger
  function showToast(message) {
    if (!toast) return;
    const toastMsgEl = toast.querySelector('.toast-msg');
    if (toastMsgEl) toastMsgEl.textContent = message;
    toast.classList.add('active');
    setTimeout(() => {
      toast.classList.remove('active');
    }, 4500);
  }

  // 9. Supabase Integration & Functional Forms Processing
  const SUPABASE_URL = 'https://kaxldxththqpljjzhcxe.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_J7SS3n3LDTxgllpRZ5EC8Q_FXxW6Vn3';

  const SUPABASE_TABLES = {
    locationPartner: 'location_partner_submissions',
    maccChargePartner: 'macc_charge_partner_submissions'
  };

  async function saveSubmissionToSupabase(tableName, payload) {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/${tableName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_PUBLISHABLE_KEY,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      let errorDetail = `HTTP ${response.status}`;
      try {
        const errJson = await response.json();
        errorDetail = errJson.message || errJson.details || errorDetail;
      } catch (_) {}
      throw new Error(errorDetail);
    }
  }

  function getCurrentPageName() {
    const path = window.location.pathname.split('/').pop();
    return path || 'index.html';
  }

  const partnerForm = document.getElementById('partnerEnquiryForm');
  if (partnerForm) {
    partnerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = partnerForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      const activeTabBtn = document.querySelector('.form-tab-btn.active');
      const rawCategory = (partnerForm.querySelector('#partnerCategory')?.value || activeTabBtn?.getAttribute('data-tab') || 'host').trim();
      const isMaccChargePartner = rawCategory === 'cpo';
      const targetTable = isMaccChargePartner
        ? SUPABASE_TABLES.maccChargePartner
        : SUPABASE_TABLES.locationPartner;

      const fullName = (partnerForm.querySelector('#fullName')?.value || '').trim();
      const phoneNumber = (partnerForm.querySelector('#phoneNumber')?.value || '').trim();
      const email = (partnerForm.querySelector('#emailAddr')?.value || '').trim();
      const organizationOrModel = (partnerForm.querySelector('#partnerRole')?.value || '').trim() || null;
      const locationCity = (partnerForm.querySelector('#cityLocation')?.value || '').trim();
      const powerEl = partnerForm.querySelector('#powerSanction');
      const bgEl = partnerForm.querySelector('#yourBackground');
      const powerVisible = !powerSanctionGroup || powerSanctionGroup.style.display !== 'none';
      const bgVisible = yourBackgroundGroup && yourBackgroundGroup.style.display !== 'none';

      const electricalLoadKw = powerVisible ? ((powerEl?.value || '').trim() || null) : null;
      const background = bgVisible ? ((bgEl?.value || '').trim() || null) : null;
      const message = (partnerForm.querySelector('#projectMessage')?.value || '').trim() || null;

      if (fullName.length < 2) {
        showToast('Please enter your full name.');
        return;
      }
      if (phoneNumber.length < 7) {
        showToast('Please enter a valid phone / WhatsApp number.');
        return;
      }
      if (!email.includes('@')) {
        showToast('Please enter a valid email address.');
        return;
      }
      if (locationCity.length < 2) {
        showToast('Please enter your city / location.');
        return;
      }

      const payload = {
        category: isMaccChargePartner ? 'cpo' : 'host',
        full_name: fullName,
        phone_number: phoneNumber,
        email: email,
        organization_or_model: organizationOrModel,
        location_city: locationCity,
        electrical_load_kw: electricalLoadKw,
        background: background,
        message: message,
        source_page: getCurrentPageName(),
        status: 'new'
      };

      submitBtn.innerHTML = 'Submitting Application...';
      submitBtn.disabled = true;

      try {
        await saveSubmissionToSupabase(targetTable, payload);
        partnerForm.reset();
        // Restore active tab state & dropdown options after reset
        const activeTab = activeTabBtn?.getAttribute('data-tab') || (isMaccChargePartner ? 'cpo' : 'host');
        if (typeof applyPartnerTabState === 'function' && formTabBtns.length) {
          applyPartnerTabState(activeTab);
        } else if (partnerCategoryInput) {
          partnerCategoryInput.value = activeTab;
        }
        const trackLabel = isMaccChargePartner ? 'MACC Charge Partner' : 'Location Partner';
        showToast(`Thank you! Your ${trackLabel} inquiry has been saved. Our team will contact you within 24 hours.`);
      } catch (err) {
        console.error(`Supabase submission to ${targetTable} failed:`, err);
        showToast('Unable to submit right now. Please check your details or call +91 9116865393.');
      } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
      }
    });
  }

  // 10. Customer Reviews & Testimonials Slider (EVgo Style)
  function initTestimonialSlider() {
    const track = document.querySelector('.testimonial-slides-track');
    const slides = document.querySelectorAll('.testimonial-slide');
    const prevBtn = document.querySelector('.testimonial-prev-btn');
    const nextBtn = document.querySelector('.testimonial-next-btn');
    const dots = document.querySelectorAll('.testimonial-dot');
    const sliderWrapper = document.querySelector('.testimonial-slider-wrapper');

    if (!track || slides.length === 0) return;

    let currentIndex = 0;
    const totalSlides = slides.length;
    let autoPlayInterval = null;
    const slideDuration = 6000;

    function goToSlide(index) {
      if (index < 0) {
        currentIndex = totalSlides - 1;
      } else if (index >= totalSlides) {
        currentIndex = 0;
      } else {
        currentIndex = index;
      }

      track.style.transform = `translateX(-${currentIndex * 100}%)`;

      slides.forEach((slide, idx) => {
        if (idx === currentIndex) {
          slide.classList.add('active');
        } else {
          slide.classList.remove('active');
        }
      });

      dots.forEach((dot, idx) => {
        if (idx === currentIndex) {
          dot.classList.add('active');
          dot.setAttribute('aria-selected', 'true');
        } else {
          dot.classList.remove('active');
          dot.setAttribute('aria-selected', 'false');
        }
      });
    }

    function nextSlide() {
      goToSlide(currentIndex + 1);
    }

    function prevSlide() {
      goToSlide(currentIndex - 1);
    }

    function startAutoplay() {
      stopAutoplay();
      autoPlayInterval = setInterval(nextSlide, slideDuration);
    }

    function stopAutoplay() {
      if (autoPlayInterval) {
        clearInterval(autoPlayInterval);
        autoPlayInterval = null;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        prevSlide();
        startAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        nextSlide();
        startAutoplay();
      });
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        goToSlide(idx);
        startAutoplay();
      });
    });

    if (sliderWrapper) {
      sliderWrapper.addEventListener('mouseenter', stopAutoplay);
      sliderWrapper.addEventListener('mouseleave', startAutoplay);
      sliderWrapper.addEventListener('focusin', stopAutoplay);
      sliderWrapper.addEventListener('focusout', startAutoplay);
      sliderWrapper.addEventListener('touchstart', stopAutoplay, { passive: true });
      sliderWrapper.addEventListener('touchend', startAutoplay, { passive: true });
    }

    // Touch swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener('touchstart', (e) => {
      if (e.changedTouches && e.changedTouches.length > 0) {
        touchStartX = e.changedTouches[0].screenX;
      }
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      if (e.changedTouches && e.changedTouches.length > 0) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
      }
    }, { passive: true });

    function handleSwipe() {
      const threshold = 40;
      if (touchEndX < touchStartX - threshold) {
        nextSlide();
      } else if (touchEndX > touchStartX + threshold) {
        prevSlide();
      }
    }

    goToSlide(0);
    startAutoplay();
  }

  initTestimonialSlider();

  // ==========================================================================
  // 10. Interactive WhatsApp Support Chat Widget
  // ==========================================================================
  function initWhatsAppWidget() {
    const widget = document.getElementById('waChatWidget');
    const triggerBtn = document.getElementById('waChatTrigger');
    const closeBtn = document.getElementById('waChatClose');
    const chatForm = document.getElementById('waChatForm');
    const chatInput = document.getElementById('waChatInput');
    const quickChips = document.querySelectorAll('.wa-quick-chip');

    if (!widget || !triggerBtn) return;

    function openChat() {
      widget.classList.add('is-open');
      triggerBtn.setAttribute('aria-expanded', 'true');
      if (chatInput) {
        setTimeout(() => chatInput.focus(), 200);
      }
    }

    function closeChat() {
      widget.classList.remove('is-open');
      triggerBtn.setAttribute('aria-expanded', 'false');
    }

    triggerBtn.addEventListener('click', () => {
      if (widget.classList.contains('is-open')) {
        closeChat();
      } else {
        openChat();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeChat);
    }

    // Quick-reply chips auto-fill the message input
    quickChips.forEach(chip => {
      chip.addEventListener('click', () => {
        const presetMsg = chip.getAttribute('data-msg') || chip.textContent.trim();
        if (chatInput) {
          chatInput.value = presetMsg;
          chatInput.focus();
        }
      });
    });

    // Send message -> redirect to WhatsApp in new tab
    if (chatForm && chatInput) {
      chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const rawMessage = chatInput.value.trim();
        const message = rawMessage || "Hi MACC Charge! I'd like to enquire about EV chargers and partnership options.";
        const waUrl = `https://wa.me/919116865393?text=${encodeURIComponent(message)}`;
        window.open(waUrl, '_blank', 'noopener,noreferrer');
        chatInput.value = '';
        closeChat();
      });
    }

    // Close popup on Escape key or clicking outside widget
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && widget.classList.contains('is-open')) {
        closeChat();
      }
    });

    document.addEventListener('click', (e) => {
      if (widget.classList.contains('is-open') && !widget.contains(e.target)) {
        closeChat();
      }
    });
  }

  initWhatsAppWidget();
});
