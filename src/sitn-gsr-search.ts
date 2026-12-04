import cssText from "./styles.css?inline";
import type {
  FTSSearchResponse,
  IntersectionResponse,
  SearchSuggestion,
  OfficeInfo,
  GeoJSONFeatureCollection,
  FTSFeature,
  GSRFeature,
} from "./types";

const SEARCH_URL = "https://sitn.ne.ch/search?partitionlimit=10&limit=1000&query=";
const INTERSECTION_URL = "https://sitn.ne.ch/apps/action_sociale/intersection";

// Static, trusted icon markup (Bootstrap Icons). Never interpolate data into these.
const ICON_DIRECTIONS = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" class="bi bi-sign-turn-right" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 8.5A2.5 2.5 0 0 1 7.5 6H9V4.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L9.41 8.658A.25.25 0 0 1 9 8.466V7H7.5A1.5 1.5 0 0 0 6 8.5V11H5z"/><path fill-rule="evenodd" d="M6.95.435c.58-.58 1.52-.58 2.1 0l6.515 6.516c.58.58.58 1.519 0 2.098L9.05 15.565c-.58.58-1.519.58-2.098 0L.435 9.05a1.48 1.48 0 0 1 0-2.098zm1.4.7a.495.495 0 0 0-.7 0L1.134 7.65a.495.495 0 0 0 0 .7l6.516 6.516a.495.495 0 0 0 .7 0l6.516-6.516a.495.495 0 0 0 0-.7L8.35 1.134Z"/></svg>`;
const ICON_PHONE = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" class="bi bi-telephone" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.654 1.328a.678.678 0 0 0-1.015-.063L1.605 2.3c-.483.484-.661 1.169-.45 1.77a17.6 17.6 0 0 0 4.168 6.608 17.6 17.6 0 0 0 6.608 4.168c.601.211 1.286.033 1.77-.45l1.034-1.034a.678.678 0 0 0-.063-1.015l-2.307-1.794a.68.68 0 0 0-.58-.122l-2.19.547a1.75 1.75 0 0 1-1.657-.459L5.482 8.062a1.75 1.75 0 0 1-.46-1.657l.548-2.19a.68.68 0 0 0-.122-.58zM1.884.511a1.745 1.745 0 0 1 2.612.163L6.29 2.98c.329.423.445.974.315 1.494l-.547 2.19a.68.68 0 0 0 .178.643l2.457 2.457a.68.68 0 0 0 .644.178l2.189-.547a1.75 1.75 0 0 1 1.494.315l2.306 1.794c.829.645.905 1.87.163 2.611l-1.034 1.034c-.74.74-1.846 1.065-2.877.702a18.6 18.6 0 0 1-7.01-4.42 18.6 18.6 0 0 1-4.42-7.009c-.362-1.03-.037-2.137.703-2.877z"/></svg>`;
const ICON_ENVELOPE = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" class="bi bi-envelope" viewBox="0 0 16 16" aria-hidden="true"><path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1zm13 2.383-4.708 2.825L15 11.105zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741M1 11.105l4.708-2.897L1 5.383z"/></svg>`;
const ICON_INFO = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" class="bi bi-info-circle" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/><path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0"/></svg>`;
const ICON_FILE = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" class="bi bi-file-earmark-text" viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5"/><path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z"/></svg>`;

class SitnGsrSearch extends HTMLElement {
  private shadow: ShadowRoot;
  private searchInput!: HTMLInputElement;
  private suggestionsDropdown!: HTMLDivElement;
  private officeCard!: HTMLDivElement;
  private errorContainer!: HTMLDivElement;
  private tooltip!: HTMLDivElement;
  private clearButton!: HTMLButtonElement;
  private searchTimeout: number | null = null;
  private abortController: AbortController | null = null;
  // Bound once so the same reference can be removed in disconnectedCallback
  private readonly boundDocumentClick = this.handleDocumentClick.bind(this);

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: "open" });
    this.render();
    this.bindEvents();
  }

  private render(): void {
    const style = document.createElement("style");
    style.textContent = cssText;

    const container = document.createElement("div");
    container.innerHTML = `
      <div class="search-container" aria-label="Rechercher un guichet social régional par commune ou localité">
        <div class="search-wrapper">
          <input 
            type="text" 
            id="location-search"
            class="search-input" 
            placeholder="Indiquez votre commune, localité ou NPA"
            autocomplete="off"
            spellcheck="false"
            aria-describedby="search-tooltip"
          />
          <button 
            type="button" 
            class="clear-button hidden" 
            aria-label="Vider le champ de recherche"
            title="Vider le champ"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"/>
            </svg>
          </button>
          <div 
            id="search-tooltip"
            class="tooltip"
            role="tooltip"
            aria-live="polite"
          >
            Entrez le nom de votre commune ou localité
          </div>
        </div>
        <div class="suggestions-dropdown hidden"></div>
        <div class="error-message hidden"></div>
        <div class="office-card hidden"></div>
      </div>
    `;

    this.shadow.appendChild(style);
    this.shadow.appendChild(container);

    // Cache DOM elements
    this.searchInput = this.shadow.querySelector(
      ".search-input"
    ) as HTMLInputElement;
    this.suggestionsDropdown = this.shadow.querySelector(
      ".suggestions-dropdown"
    ) as HTMLDivElement;
    this.officeCard = this.shadow.querySelector(
      ".office-card"
    ) as HTMLDivElement;
    this.errorContainer = this.shadow.querySelector(
      ".error-message"
    ) as HTMLDivElement;
    this.tooltip = this.shadow.querySelector(
      ".tooltip"
    ) as HTMLDivElement;
    this.clearButton = this.shadow.querySelector(
      ".clear-button"
    ) as HTMLButtonElement;
  }

  private bindEvents(): void {
    this.searchInput.addEventListener(
      "input",
      this.handleSearchInput.bind(this)
    );
    this.searchInput.addEventListener("blur", this.handleInputBlur.bind(this));
    this.searchInput.addEventListener(
      "focus",
      this.handleInputFocus.bind(this)
    );
    // Clear button event
    this.clearButton.addEventListener(
      "click",
      this.handleClearClick.bind(this)
    );
  }

  connectedCallback(): void {
    // Close dropdown when clicking outside
    document.addEventListener("click", this.boundDocumentClick);
  }

  private handleSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const query = target.value.trim();

    // Clear any existing timeout
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }

    // Hide error and office card when new search starts
    this.hideError();
    this.hideOfficeCard();
    this.updateTooltipVisibility();
    this.updateClearButtonVisibility();

    if (query.length < 3) {
      this.hideSuggestions();
      return;
    }

    // Debounce the search
    this.searchTimeout = window.setTimeout(() => {
      this.performSearch(query);
    }, 300);
  }

  private handleInputBlur(): void {
    // Delay hiding suggestions to allow for clicks
    setTimeout(() => {
      this.hideSuggestions();
    }, 200);
  }

  private handleInputFocus(): void {
    const query = this.searchInput.value.trim();
    if (query.length >= 3) {
      this.performSearch(query);
    }
  }

  private handleDocumentClick(event: Event): void {
    if (!this.contains(event.target as Node)) {
      this.hideSuggestions();
    }
  }

  private updateTooltipVisibility(): void {
    const isEmpty = this.searchInput.value.trim() === "";
    if (isEmpty) {
      this.tooltip.classList.remove("hidden");
    } else {
      this.tooltip.classList.add("hidden");
    }
  }

  private updateClearButtonVisibility(): void {
    const hasValue = this.searchInput.value.trim() !== "";
    if (hasValue) {
      this.clearButton.classList.remove("hidden");
    } else {
      this.clearButton.classList.add("hidden");
    }
  }

  private handleClearClick(): void {
    this.searchInput.value = "";
    this.searchInput.focus();
    this.hideSuggestions();
    this.hideOfficeCard();
    this.hideError();
    this.updateTooltipVisibility();
    this.updateClearButtonVisibility();
  }

  private async performSearch(query: string): Promise<void> {
    try {
      // Cancel any pending request
      if (this.abortController) {
        this.abortController.abort();
      }
      this.abortController = new AbortController();

      this.showLoading();

      const searchUrl = SEARCH_URL + encodeURIComponent(query);

      const response = await fetch(searchUrl, {
        signal: this.abortController.signal,
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Search request failed: HTTP ${response.status}`);
      }

      const data: FTSSearchResponse = await response.json();

      const filteredFeatures = data.features.filter(
        (feature) =>
          feature.properties.layer_name === "communes" ||
          feature.properties.layer_name === "localite" ||
          feature.properties.layer_name === "gsr002_guichet_social_regional" ||
          (feature.properties.layer_name === "nom_local_lieu_dit" &&
            feature.properties.label.includes("Tène"))
      );

      this.displaySuggestions(filteredFeatures);

    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        // Request was cancelled, ignore
        return;
      }

      console.error("Erreur lors de la recherche:", error);
      this.showError(
        "Erreur lors de la recherche, veuillez nous contacter au 032 889 85 02."
      );
      this.hideSuggestions();
    }
  }

  private showLoading(): void {
    this.suggestionsDropdown.innerHTML =
      '<div class="loading">Recherche en cours...</div>';
    this.showSuggestions();
  }

  private displaySuggestions(features: FTSFeature[]): void {
    if (features.length === 0) {
      this.suggestionsDropdown.innerHTML =
        '<div class="no-results">Cette commune ou localité n\'existe pas dans le canton de Neuchâtel</div>';
      this.showSuggestions();
      return;
    }

    const suggestions: SearchSuggestion[] = features.map((feature) => ({
      feature,
      displayText: feature.properties.label,
    }));

    this.suggestionsDropdown.innerHTML = "";

    suggestions.forEach((suggestion) => {
      const item = document.createElement("div");
      item.className = "suggestion-item";
      item.textContent = suggestion.displayText;
      item.addEventListener("click", () =>
        this.handleSuggestionClick(suggestion.feature)
      );
      this.suggestionsDropdown.appendChild(item);
    });

    this.showSuggestions();
  }

  private async handleSuggestionClick(feature: FTSFeature): Promise<void> {
    try {
      this.hideSuggestions();
      this.hideError();

      // Update input with selected location
      this.searchInput.value = feature.properties.label;
      const intersectFeature: GeoJSONFeatureCollection = {
        type: "FeatureCollection",
        features: [feature],
      };

      // Call intersection service
      await this.fetchOfficeInfo(intersectFeature);
    } catch (error) {
      console.error("Error handling suggestion click:", error);
      this.showError(
        "Aucun guichet trouvé. Veuillez nous contacter au 032 889 85 02 "
      );
    }
  }

  private async fetchOfficeInfo(
    pointFeatureCollection: GeoJSONFeatureCollection
  ): Promise<void> {
    const response = await fetch(INTERSECTION_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(pointFeatureCollection),
    });

    if (!response.ok) {
      throw new Error(`Intersection request failed: HTTP ${response.status}`);
    }

    const data: IntersectionResponse = await response.json();

    if (data.features.length === 0) {
      this.showError(
        `Aucun guichet trouvé pour les coordonnée ${pointFeatureCollection.features[0].geometry.coordinates}`
      );
      return;
    }

    // Use the first feature
    const officeFeature = data.features[0];
    this.displayOfficeInfo(officeFeature);
  }

  private displayOfficeInfo(feature: GSRFeature): void {
    const properties = feature.properties;

    const officeInfo: OfficeInfo = {
      nom_gsr: properties.nom_gsr || "",
      numero_telephone: properties.numero_telephone || "",
      email: properties.email || "",
      form_prise_contact: properties.form_prise_contact || "",
      informations: properties.informations || "",
      adresse: properties.adresse.split(" - ")[0] || properties.adresse,
      localite: properties.adresse.split(" - ")[1] || "",
      google_maps: properties.google_maps || "",
      demande: "https://www.ne.ch/iDPS",
    };

    const hasValidInfo = Object.entries(officeInfo).some(
      ([key, value]) => key !== "demande" && value && value.trim() !== ""
    );

    if (!hasValidInfo) {
      this.showError(
        "Malheureusement aucun service n'a été trouvé pour cet emplacement."
      );
      return;
    }

    const card = this.officeCard;
    card.replaceChildren();

    const title = document.createElement("h3");
    title.textContent = officeInfo.nom_gsr || "Guichet social régional";
    card.appendChild(title);

    const info = document.createElement("div");
    info.className = "office-info";
    card.appendChild(info);

    // Address + directions
    const address = this.createInfoValue();
    address.append(
      officeInfo.adresse,
      document.createElement("br"),
      officeInfo.localite,
      document.createElement("br")
    );
    info.appendChild(
      this.createFlexRow(
        address,
        this.createInfoValue(
          this.createLink(this.safeUrl(officeInfo.google_maps), ICON_DIRECTIONS, "Itinéraire", false)
        )
      )
    );
    info.appendChild(document.createElement("hr"));

    // Phone
    const phone = this.createInfoValue();
    phone.textContent = officeInfo.numero_telephone;
    info.appendChild(
      this.createFlexRow(
        phone,
        this.createInfoValue(
          this.createLink(this.telUrl(officeInfo.numero_telephone), ICON_PHONE, "Appeler", false, { newTab: false })
        )
      )
    );
    info.appendChild(document.createElement("hr"));

    // Contact form + informations
    info.appendChild(
      this.createFlexRow(
        this.createInfoValue(
          this.createLink(this.safeUrl(officeInfo.form_prise_contact), ICON_ENVELOPE, "Nous écrire", true)
        ),
        this.createInfoValue(
          this.createLink(this.safeUrl(officeInfo.informations), ICON_INFO, "Informations et horaires", true)
        )
      )
    );
    info.appendChild(document.createElement("hr"));

    // Social benefits request
    const demandeLink = this.createLink(
      this.safeUrl(officeInfo.demande),
      ICON_FILE,
      "Commencer une demande de prestations sociales",
      true,
      { rel: "noopener noreferrer external" }
    );
    const hint = document.createElement("span");
    hint.className = "visually-hidden";
    hint.textContent = "(ouvre un site externe dans un nouvel onglet)";
    demandeLink.appendChild(hint);
    const demande = this.createInfoValue(demandeLink);
    demande.classList.add("full-width");
    info.appendChild(demande);

    this.officeCard.classList.remove("hidden");
  }

  private showSuggestions() {
    this.suggestionsDropdown.classList.remove("hidden");
    this.searchInput.classList.add("suggested");
  }

  private hideSuggestions(): void {
    this.suggestionsDropdown.classList.add("hidden");
    this.searchInput.classList.remove("suggested");
  }

  private hideOfficeCard(): void {
    this.officeCard.classList.add("hidden");
  }

  private showError(message: string): void {
    this.errorContainer.textContent = message;
    this.errorContainer.classList.remove("hidden");
  }

  private hideError(): void {
    this.errorContainer.classList.add("hidden");
  }

  private createFlexRow(...children: HTMLElement[]): HTMLDivElement {
    const row = document.createElement("div");
    row.className = "flex";
    row.append(...children);
    return row;
  }

  private createInfoValue(...children: Node[]): HTMLDivElement {
    const div = document.createElement("div");
    div.className = "info-value";
    div.append(...children);
    return div;
  }

  /**
   * Builds a link with an icon. `iconSvg` must be a trusted constant:
   * it is the only markup parsed as HTML in the office card.
   */
  private createLink(
    href: string,
    iconSvg: string,
    label: string,
    labelInsideIcon: boolean,
    options: { newTab?: boolean; rel?: string } = {}
  ): HTMLAnchorElement {
    const { newTab = true, rel = "noopener noreferrer" } = options;
    const link = document.createElement("a");
    link.href = href;
    if (newTab) {
      link.target = "_blank";
      link.rel = rel;
    }
    const icon = document.createElement("span");
    icon.className = "icon";
    icon.innerHTML = iconSvg;
    link.appendChild(icon);
    (labelInsideIcon ? icon : link).append(label);
    return link;
  }

  /** Returns the URL only if it uses an allowed scheme, "#" otherwise. */
  private safeUrl(url: string, allowedProtocols: string[] = ["https:"]): string {
    try {
      const parsed = new URL(url, window.location.href);
      return allowedProtocols.includes(parsed.protocol) ? parsed.href : "#";
    } catch {
      return "#";
    }
  }

  /** Builds a tel: URL keeping only digits and a leading "+". */
  private telUrl(phone: string): string {
    const cleaned = phone.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
    return cleaned ? `tel:${cleaned}` : "#";
  }

  disconnectedCallback(): void {
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    if (this.abortController) {
      this.abortController.abort();
    }
    document.removeEventListener("click", this.boundDocumentClick);
  }
}

customElements.define("sitn-gsr-search", SitnGsrSearch);

export default SitnGsrSearch;
