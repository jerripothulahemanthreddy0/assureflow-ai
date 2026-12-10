/**
 * Main application script for responsive website
 */
document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".nav-link");
  const ctaButton = document.getElementById("ctaButton");
  const ctaMessage = document.getElementById("ctaMessage");
  const currentYearSpan = document.getElementById("currentYear");

  // Set dynamic copyright year in footer
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

  // Toggle mobile navigation menu
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", !isExpanded);
      navToggle.classList.toggle("open");
      navMenu.classList.toggle("active");
    });

    // Close menu when clicking on any navigation link
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navMenu.classList.remove("active");
      });
    });

    // Close menu when clicking outside the navbar
    document.addEventListener("click", (event) => {
      const target = event.target;
      if (!navToggle.contains(target) && !navMenu.contains(target)) {
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navMenu.classList.remove("active");
      }
    });
  }

  // Interactive hero CTA button
  if (ctaButton && ctaMessage) {
    let clickCount = 0;
    ctaButton.addEventListener("click", () => {
      clickCount += 1;
      if (clickCount === 1) {
        ctaMessage.textContent = "Thank you for getting started! Welcome aboard.";
      } else {
        ctaMessage.textContent = `Action confirmed (${clickCount} times). Ready to build something great!`;
      }
      ctaMessage.style.opacity = "1";
    });
  }

  // Active link highlighting on scroll
  const sections = document.querySelectorAll("section[id]");
  const handleScroll = () => {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;

    sections.forEach((current) => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 100;
      const sectionId = current.getAttribute("id");
      const activeLink = document.querySelector(`.nav-menu a[href*="${sectionId}"]`);

      if (activeLink) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          activeLink.classList.add("active");
        } else {
          activeLink.classList.remove("active");
        }
      }
    });
  };

  window.addEventListener("scroll", handleScroll);
});
