'use strict';
const qs = (selector, root = document) => root.querySelector(selector);
const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];
const query = new URLSearchParams(location.search);
const still = query.get('still') === '1';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const page = document.body.dataset.page;
const services = [
  { id:'landscape', title:"Landscape project", fee:"from 24,000 ₽ / hundred square meters", intro:"Complete garden project, from general idea to working drawings.", items:["General plan and routes around the site","Vertical layout and coverings","Dendroplane and planting schemes","Site lighting","Watering and drainage","Specifications and bills of materials"], image:'forest', group:"Design" },
  { id:'concept', title:"Garden concept", fee:"from 12,000 ₽ / hundred square meters", intro:"We find the character of the future garden and connect it with the architecture of the house.", items:["Zoning of the site","Sketch master plan","Palette of plants and materials","Types of main spaces"], image:'court', group:"Design" },
  { id:'renewal', title:"Reconstruction of the site", fee:"from 16,000 ₽ / hundred square meters", intro:"We are reconsidering the existing garden, preserving what is already valuable.", items:["Survey of an existing site","Tree Conservation Scheme","Updating routes and recreation areas","Sequential Implementation Plan"], image:'slope', group:"Design" },
  { id:'planting', title:"Planting project", fee:"from 8,000 ₽ / hundred square meters", intro:"We select plantings based on soil, light and affordable care.", items:["Dendroplane","Assortment of plants","Flower bed schemes","Statement for nurseries"], image:'meadow', group:"Design" },
  { id:'lighting', title:"Garden lighting", fee:"from 95,000 ₽ / project", intro:"We create an evening scenario for the site without unnecessary light.", items:["Routes and evening recreation areas","Lighting accents","Lamp placement diagram","Equipment list"], image:'court', group:"Design" },
  { id:'water', title:"Watering and drainage", fee:"from 110,000 ₽ / project", intro:"We think over the engineering basis along with plantings and relief.", items:["Initial site data","Irrigation zone diagram","Design solutions for drainage","Set of drawings and specifications"], image:'slope', group:"Design" },
  { id:'supervision', title:"Author's supervision", fee:"from 48,000 ₽ / month", intro:"We help preserve design decisions during implementation.", items:["Agreed schedule of departures","Answers to contractors","Design Compliance Check","Coordination of material samples"], image:'forest', group:"Escort" },
  { id:'supply', title:"Garden equipment", fee:"8% / of the procurement budget", intro:"We compare plants and materials with the project and the agreed budget.", items:["Selection of plants in nurseries","Coatings and street light","Checking delivery records","Coordination of replacements"], image:'meadow', group:"Escort" }
];
const projects = [
  { id:'forest', title:"Forest Garden", area:"2,400 m²", kind:"Woodland gardens", category:'forest', stage:"Concept, landing", image:'forest', ratio:'wide', description:"Mature birch trees set the structure of the site. Stone paths wind around the trees, and ferns and sedges maintain the woodland character.", detail:"The main route connects the house, the terrace and a small recreation area. The plantings do not cover the trunks and leave a clear view. Instead of continuous paving, individual slabs of light stone are used." },
  { id:'court', title:"Courtyard", area:"800 m²", kind:"Chamber gardens", category:'court', stage:"Concept, improvement", image:'court-vertical', ratio:'tall', description:"A small garden becomes an extension of the rooms. A multi-stemmed tree and a water mirror collect the space around the terrace.", detail:"The stone repeats the material of the house. Hedging creates privacy, while low plantings keep the center of the yard open. Each view from the window shows part of the overall composition." },
  { id:'meadow', title:"Garden by the meadow", area:"3,600 m²", kind:"Natural gardens", category:'natural', stage:"Concept, dendroplane", image:'meadow', ratio:'wide', description:"The open area turns into a meadow. Extended plantings of grasses and perennials preserve distant views and wind movement.", detail:"A gravel path leads to a small gazebo. Flowering is distributed throughout the season, and rare fruit trees provide shade and do not block the horizon." },
  { id:'slope', title:"Garden on a slope", area:"1800 m²", kind:"Natural gardens", category:'natural', stage:"Concept, relief", image:'slope', ratio:'wide', description:"The relief becomes the basis of the garden. Wide steps link the terraces, and plantings soften the retaining walls.", detail:"Transitions between levels provide different vantage points. Stone, pine and tranquil flower beds unite the site. Open areas are reserved for relaxation and walking." }
];
const slides = [
  { label:"Approach", text:"We design the entire garden. From the first line to the last landing." },
  { label:"Place", text:"We preserve the character of the site: topography, mature trees and open views." },
  { label:"Life", text:"We create space for your life. For breakfasts on the terrace, walks and quiet evenings at home." }
];
function image(name, alt, cls, eager) {
  const vertical = name === 'portrait' || name === 'court-vertical';
  return '<img class="' + (cls || '') + '" src="/demo/mora/assets/' + name + '.webp" width="' + (vertical ? 1024 : 1536) + '" height="' + (vertical ? 1536 : 1024) + '" alt="' + alt + '" ' + (eager ? 'fetchpriority="high"' : 'loading="lazy"') + '>';
}
function logo(extra) {
  return '<a class="brand ' + (extra || '') + "\" href=\"index.html\" aria-label=\"Mora, home\"><strong>MORA</strong><span>LANDSCAPE BUREAU</span></a>";
}
function header() {
  const links = [["/en/demo/mora/","About the bureau",'about'],["/en/demo/mora/services","Services","/en/demo/mora/services"],["/en/demo/mora/projects","Projects","/en/demo/mora/projects"],["/en/demo/mora/contacts","Contacts","/en/demo/mora/contacts"]];
  return "<div class=\"top-sentinel\" aria-hidden=\"true\"></div><a class=\"skip-link\" href=\"#content\">Go to content</a><header class=\"site-header\"><div class=\"container header-inner\">" + logo() +
    "<nav class=\"desktop-nav\" aria-label=\"Main navigation\">" + links.map(link => '<a href="' + link[0] + '"' + (page === link[2] ? ' aria-current="page"' : '') + '>' + link[1] + '</a>').join('') +
    "</nav><a class=\"header-cta\" href=\"#discuss\">Discuss the project</a><button class=\"menu-toggle\" type=\"button\" aria-label=\"Open menu\" aria-controls=\"mobile-menu\" aria-expanded=\"false\"><span></span><span></span></button></div></header>" +
    "<dialog class=\"mobile-menu\" id=\"mobile-menu\" aria-label=\"Navigation\"><div class=\"menu-heading\">" + logo() + "<button class=\"menu-close\" type=\"button\" aria-label=\"Close menu\">×</button></div><nav><a href=\"/en/demo/mora/\">Home</a>" +
    links.map(link => '<a href="' + link[0] + '">' + link[1] + '</a>').join('') + "</nav><a class=\"button menu-discuss\" href=\"#discuss\">Discuss the project</a></dialog>";
}
function serviceRows(withHeading) {
  return '<section class="services-section container reveal" id="services">' + (withHeading ? "<h2 class=\"section-title\">Services</h2>" : '') +
    ["Design","Escort"].map(group => '<div class="service-category"><h3>' + group + '</h3><div>' +
    services.filter(item => item.group === group).map(item => '<a class="service-row" href="service.html?id=' + item.id + '"><span>' + item.title + '</span><span class="row-arrow" aria-hidden="true">↗</span></a>').join('') + '</div></div>').join('') + '</section>';
}
function card(project) {
  return '<article class="project-card reveal" data-category="' + project.category + '"><a class="project-media ' + project.ratio + '" href="project.html?id=' + project.id + '">' +
    image(project.image, project.title + ". Private garden concept") + '<span class="project-stage">' + project.stage + '</span></a><div class="project-caption"><a href="project.html?id=' + project.id + '">' + project.title +
    '<span>' + project.area + ' / ' + project.kind.toLowerCase() + '</span></a><a class="project-arrow" aria-label="View ' + project.title + '" href="project.html?id=' + project.id + '">↗</a></div></article>';
}
function portfolio(withFilters) {
  return '<section class="projects-section container" id="projects">' + (!withFilters ? "<h2 class=\"section-title reveal\">Projects</h2>" : '') +
    (withFilters ? "<div class=\"project-filters\" role=\"group\" aria-label=\"Project categories\">" + [['all',"All projects"],['forest',"Woodland gardens"],['court',"Chamber gardens"],['natural',"Natural gardens"]].map((item,index) => '<button type="button" data-filter="' + item[0] + '" aria-pressed="' + (index === 0) + '" class="' + (index === 0 ? 'selected' : '') + '">' + item[1] + '</button>').join('') + '</div>' : '') +
    '<div class="masonry"><div class="project-column">' + card(projects[0]) + card(projects[2]) + '</div><div class="project-column">' + card(projects[1]) + card(projects[3]) + '</div></div>' +
    (!withFilters ? "<a class=\"button all-projects\" href=\"/en/demo/mora/projects\">View all projects (4)</a>" : "<p class=\"portfolio-note\" role=\"status\">Showing all 4 concepts</p>") + '</section>';
}
const heroScenes = [
  {id:'forest',label:"Lesnoy",image:'forest',project:projects[0],copy:"We save mature trees. We create routes between the house, the terrace and quiet places in the garden.",points:[{x:31,y:23,title:"Mature trees",text:"The crowns set the character of the garden. We build landings and routes around them."},{x:46,y:73,title:"Route through the garden",text:"A stone path connects the house to the terrace and seating areas."},{x:74,y:67,title:"Low tier",text:"Grasses and perennials soften the transition between stone, trees and lawn."}]},
  {id:'court',label:"Chamber",image:'court',project:projects[1],copy:"We continue with the outdoor rooms. Stone, water table and wood bring the small courtyard together into a cohesive space.",points:[{x:39,y:27,title:"Tree in the yard",text:"The multi-trunk form leaves the lower level open and creates soft shade."},{x:62,y:74,title:"water mirror",text:"The reflection of the sky and canopy adds depth to a small space."},{x:24,y:75,title:"Terrace near the house",text:"Stone connects architecture with the garden. The rest area remains next to the rooms."}]},
  {id:'meadow',label:"Open",image:'meadow',project:projects[2],copy:"We leave room for the horizon. Plantings work with the wind and the seasons, and open spaces work with your daily life.",points:[{x:45,y:29,title:"Open horizon",text:"Low plantings preserve distant views and do not overwhelm the landscape."},{x:38,y:71,title:"walking path",text:"A smooth route passes through plantings and connects open areas."},{x:72,y:57,title:"Seasonal plantings",text:"Grasses and perennials change the pattern of the garden throughout the year."}]}
];
function hero() {
  const scene = heroScenes[0];
  return "<div class=\"hero-grid\"><div class=\"hero-copy\"><p class=\"hero-eyebrow\">Private gardens · landscape architecture</p><h1 class=\"hero-title\"><span class=\"hero-line\"><span>The garden begins</span></span><span class=\"hero-line\"><span>with your rhythm.</span></span></h1><p class=\"hero-lead\">We connect architecture, plants and your habits. So that behind the door of the house there begins a place in which you want to stay.</p>" +
    "<div class=\"hero-controls\" role=\"tablist\" aria-label=\"Character of the garden\">" + heroScenes.map((s,i)=>'<button type="button" class="hero-tab'+(i===0?' selected':'')+'" id="hero-tab-'+s.id+'" role="tab" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'" aria-controls="hero-panel" data-hero-scene="'+i+'"><span class="tab-dot" aria-hidden="true"></span>'+s.label+'</button>').join('')+'</div><p class="hero-description" id="hero-description">'+scene.copy+"</p><div class=\"hero-actions\"><a class=\"button\" href=\"/en/demo/mora/projects\">View the gardens <span aria-hidden=\"true\">↗</span></a><a class=\"text-link\" href=\"#approach\">Our approach <span aria-hidden=\"true\">↓</span></a></div></div>" +
    "<figure class=\"hero-visual\" id=\"hero-panel\" role=\"tabpanel\" aria-labelledby=\"hero-tab-forest\" aria-busy=\"false\"><div class=\"hero-stage\"><a class=\"hero-picture\" id=\"hero-project-link\" href=\"/en/demo/mora/project?id=forest\" aria-label=\"Open the Forest Garden concept\">"+image('forest',"Forest garden. Stone path among mature trees and perennials",'hero-image',true)+'</a><div class="hero-frame" aria-hidden="true"></div><div class="hero-hotspots">'+scene.points.map((point,i)=>'<button type="button" class="hero-hotspot'+(i===0?' selected':'')+'" data-hero-point="'+i+'" style="--point-x:'+point.x+'%;--point-y:'+point.y+'%" aria-label="'+point.title+'" aria-pressed="'+(i===0)+'" aria-describedby="hero-point-text"><span aria-hidden="true">+</span></button>').join('')+"</div><span class=\"hero-photo-note\">Author's concept</span></div><figcaption><div class=\"hero-project-caption\"><a id=\"hero-caption-link\" href=\"/en/demo/mora/project?id=forest\"><strong id=\"hero-project-title\">"+scene.project.title+'</strong><span id="hero-project-area">'+scene.project.area+" / private plot</span></a><span class=\"hero-caption-arrow\" aria-hidden=\"true\">↗</span></div><div class=\"hero-point-caption\" aria-live=\"polite\"><strong id=\"hero-point-title\">"+scene.points[0].title+'</strong><p id="hero-point-text">'+scene.points[0].text+'</p></div><p class="hero-image-error" role="alert" hidden></p></figcaption></figure></div><div class="facts hero-facts">' +
    [[4,"garden concept","in portfolio"],[3,"nature of the site","for different lives"],[6,"project sections","single solution"],[2,"support format","after design"]].map(item=>'<div class="fact"><strong data-count="'+item[0]+'">'+item[0]+'</strong><p>'+item[1]+'<span>'+item[2]+'</span></p></div>').join('')+'</div>';
}
function about() {
  return '<section class="about-section container hero-section">' + hero() + '</section>' +
    "<section class=\"approach container\" id=\"approach\" aria-label=\"Bureau approach\"><div class=\"slider-top\"><span id=\"slide-count\">1 / 3</span><div class=\"slide-progress\" role=\"group\" aria-label=\"Select a thought\">" + slides.map((item,index) => '<button type="button" data-slide="' + index + '" aria-label="' + item.label + '" aria-pressed="' + (index === 0) + '"><span></span></button>').join('') +
    "</div><span id=\"slide-label\">Approach</span></div><div class=\"slider-window\" tabindex=\"0\" aria-roledescription=\"карусель\" aria-label=\"Mora&#39;s approach\"><div class=\"slider-track\">" + slides.map((item,index) => '<article class="slide" aria-hidden="' + (index !== 0) + '"><h2>' + item.text + '</h2></article>').join('') +
    "</div></div><button class=\"slider-pause\" type=\"button\" aria-pressed=\"false\">Suspend</button></section>" +
    "<section class=\"studio-section container\"><h2 class=\"section-title reveal\">Landscape bureau Mora</h2><p class=\"studio-subtitle reveal\">A garden as an extension of architecture and your life</p><div class=\"studio-columns\">" +
    [["Design","We combine terrain, routes and recreation areas."],["Landings","We select plants for light, soil and season."],["Escort","We help maintain decisions on site."]].map(item => '<article class="reveal"><h3>' + item[0] + '</h3><p>' + item[1] + '</p></article>').join('') + '</div></section>' + serviceRows(true) + portfolio(false);
}
function projectDecisions(project) {
  const scene = heroScenes.find(item=>item.id===project.id);
  const decisions = scene ? scene.points : [
    {title:"Terraces according to the relief",text:"Retaining walls create calm areas on a slope. Each has its own vantage point."},
    {title:"Planting near a stone",text:"Pines, grasses and perennials soften the boundaries between garden levels."},
    {title:"Communication between levels",text:"Wide steps combine the terraces into one walking route."}
  ];
  return "<section class=\"project-decisions\"><h2>How the garden is arranged</h2><div>"+decisions.map(item=>'<article><h3>'+item.title+'</h3><p>'+item.text+'</p></article>').join('')+'</div></section>';
}
function projectPage() {
  const project = projects.find(item => item.id === query.get('id'));
  if (!project) return "<section class=\"container\"><h1>Project not found</h1><a class=\"text-link\" href=\"/en/demo/mora/projects\">Open all projects</a></section>";
  document.title = project.title + ' / Mora';
  return '<article class="project-detail container"><h1>' + project.title + '</h1><p class="detail-location">' + project.kind + '</p><div class="detail-facts"><span>2026</span><span>' + project.stage + '</span><span>' + project.area + '</span></div><div class="detail-copy"><p>' + project.description + '</p><p>' + project.detail + "</p><p>The author's concept of a private plot. Plants, routes and materials are presented as a single system.</p></div><a class=\"detail-image reveal\" href=\"assets/" + project.image + ".webp\" data-lightbox aria-label=\"Consider " + project.title + '">' + image(project.image,project.title) + '</a>' + projectDecisions(project) + "<div class=\"detail-bottom\"><a class=\"text-link\" href=\"/en/demo/mora/projects\">← All projects</a><a class=\"text-link\" href=\"project.html?id=" + projects[(projects.indexOf(project)+1)%projects.length].id + "\">Next project →</a></div></article>";
}
function servicePage() {
  const service = services.find(item => item.id === query.get('id'));
  if (!service) return "<section class=\"container\"><h1>Service not found</h1><a href=\"/en/demo/mora/services\">All services</a></section>";
  document.title = service.title + ' / Mora';
  return '<article class="service-detail container"><h1>' + service.title + '</h1><div class="service-description"><div><p class="service-intro">' + service.intro + "</p><h2>What’s included</h2><ul>" +
    service.items.map(item=>'<li>'+item+'</li>').join('') + '</ul><p class="service-fee">' + service.fee + "</p><p class=\"fee-note\">Guide for the template. The final cost depends on the area and scope of work. Materials and sales are paid separately.</p><a class=\"button\" href=\"#discuss\">Discuss the problem</a></div><figure class=\"reveal\">" +
    image(service.image,service.title + ". Example of a garden concept") + "</figure></div><a class=\"text-link\" href=\"/en/demo/mora/services\">← All services</a></article>";
}
function contactPage() {
  return "<section class=\"contact-page container\"><h1>Contacts</h1><div class=\"contact-page-grid\"><div class=\"contact-links\"><a href=\"#discuss\">Discuss the site <span>↘</span></a><a href=\"/en/demo/mora/services\">Select a service <span>↗</span></a><a href=\"/en/demo/mora/projects\">View the gardens <span>↗</span></a><button type=\"button\" data-contact-copy>Copy link <span>↗</span></button><p role=\"status\" id=\"copy-status\">Start with the plot and wishes for the future garden.</p></div><figure>" +
    "<iframe title=\"Interactive map for choosing a project location\" src=\"https://www.openstreetmap.org/export/embed.html?bbox=36.5%2C55.3%2C38.4%2C56.3&amp;layer=mapnik\" loading=\"lazy\" referrerpolicy=\"no-referrer\"></iframe><figcaption>Map for selecting a project site. The company's address and contacts are added during onboarding.</figcaption></figure></div></section>";
}
const documents = {
  privacy:{title:"Privacy",body:"The name, phone number, comment and selected service are used only to generate a text brief on your device. The form does not send information to the server. The brief can be saved, supplemented or transferred independently."},
  data:{title:"Data in the brief",body:"You choose what information to include in the brief. Your name and phone number allow you to create a clear application. After formation, the text is saved in the downloaded file. The site does not store the contents of the form after the page is closed."},
  cookies:{title:"Browser settings",body:"The site can only save your interface preferences: the state of the settings and the resolution of animations. External analytics and advertising services are not connected. The contact page loads an external OpenStreetMap: its server receives the usual technical details of the request, including the IP address. Form data is not transferred to the card. Navigation and form work without saving preferences."},
  use:{title:"Using a template",body:"Mora presents the concept of a landscape bureau. The portfolio consists of the author's concepts. Prices serve as examples of the cost of services. Real contact and legal details of the company are added during onboarding."}
};
function legalPage() {
  const doc = documents[query.get('doc')] || documents.privacy;
  return '<article class="legal-page container"><h1>' + doc.title + '</h1><p>' + doc.body + "</p><button class=\"text-link\" type=\"button\" data-cookie-settings>Open settings</button><a class=\"text-link\" href=\"/en/demo/mora/\">Return to bureau</a></article>";
}
function discussion() {
  return "<section class=\"discussion container reveal\" id=\"discuss\"><h2 class=\"section-title\">Discuss the project</h2><div class=\"discussion-grid\"><form id=\"project-form\"><label class=\"sr-only\" for=\"client-name\">First and last name</label><input id=\"client-name\" name=\"name\" placeholder=\"First and last name\" autocomplete=\"name\" maxlength=\"80\" required>" +
    "<label class=\"sr-only\" for=\"client-phone\">Phone number</label><input id=\"client-phone\" name=\"phone\" type=\"tel\" placeholder=\"Phone number\" autocomplete=\"tel\" inputmode=\"tel\" maxlength=\"18\" required><label class=\"sr-only\" for=\"client-comment\">Comment</label><input id=\"client-comment\" name=\"comment\" placeholder=\"Comment\" maxlength=\"2000\">" +
    "<fieldset class=\"service-choice\"><legend class=\"sr-only\">Service</legend><label><input type=\"radio\" name=\"direction\" value=\"Проектирование сада\" required><span>Garden design</span></label><label><input type=\"radio\" name=\"direction\" value=\"Сопровождение реализации\" required><span>Implementation support</span></label></fieldset>" +
    "<label class=\"consent\"><input type=\"checkbox\" name=\"consent\" required><span>I have become acquainted with <a href=\"/en/demo/mora/legal?doc=privacy\">privacy policy</a></span></label><label class=\"consent\"><input type=\"checkbox\" name=\"briefPermission\" required><span>I agree to form a brief from <a href=\"/en/demo/mora/legal?doc=data\">specified data</a></span></label><button class=\"button form-submit\" type=\"submit\">Save brief</button><p class=\"form-note\">The file will be saved on the device. No data is sent.</p><p id=\"form-error\" class=\"form-error\" role=\"alert\"></p></form>" +
    '<aside class="discussion-person"><div class="person-heading">' + image('portrait',"Workshop Mora") + "<div><h3>Mora</h3><p>Landscape Architecture Bureau</p></div></div><div class=\"speech\" role=\"status\"><p id=\"response-text\">Tell us about the site and your wishes. Let's collect the initial data into a convenient brief.</p><button type=\"button\" id=\"download-again\" class=\"text-link\" hidden>Download the brief again</button></div></aside></div></section>";
}
function footer() {
  return "<footer class=\"footer container\"><a class=\"footer-logo\" href=\"/en/demo/mora/\" aria-label=\"Mora, home\">MORA</a><div class=\"footer-data\"><div><p>Conceptual work Stack</p><p>Private gardens and landscape</p><p>Author's concepts</p></div><div><a href=\"/en/demo/mora/\">About the bureau</a><a href=\"/en/demo/mora/services\">Services and cost</a><a href=\"/en/demo/mora/projects\">Projects</a></div><div><a href=\"/en/demo/mora/contacts\">Discuss the site</a><a href=\"#discuss\">Save brief</a><button type=\"button\" data-cookie-settings>Browser settings</button></div><div><a href=\"/en/demo/mora/legal?doc=privacy\">Privacy</a><a href=\"/en/demo/mora/legal?doc=data\">Data in the brief</a><a href=\"/en/demo/mora/legal?doc=cookies\">Settings and cookies</a><a href=\"/en/demo/mora/legal?doc=use\">About the template</a></div></div><p class=\"copyright\">© Mora, 2026</p></footer>" +
    "<div class=\"cookie-shade\" hidden></div><section class=\"cookie-banner\" aria-label=\"Browser settings\" hidden><h2>Browser settings</h2><p>We save only the selected interface settings. External analytics and advertising services are not used.</p><div><button type=\"button\" class=\"button secondary\" data-preferences=\"reject\">Don't save</button><button type=\"button\" class=\"button secondary\" data-cookie-settings>Customize</button><button type=\"button\" class=\"button\" data-preferences=\"accept\">Save settings</button></div><a href=\"/en/demo/mora/legal?doc=cookies\">More about settings</a></section>" +
    "<button type=\"button\" class=\"cookie-reopen\" data-cookie-settings>Settings</button><dialog class=\"preferences-dialog\" id=\"preferences-dialog\" aria-labelledby=\"preferences-title\"><div class=\"dialog-heading\"><h2 id=\"preferences-title\">Site settings</h2><button type=\"button\" class=\"dialog-close\" data-close aria-label=\"Close settings\">×</button></div><label class=\"preference\"><span>Basic functions<small>Navigation, form and viewing projects</small></span><input type=\"checkbox\" checked disabled aria-label=\"Basic features are always on\"></label><label class=\"preference\"><span>Animations<small>Transitions, counters and slider</small></span><input type=\"checkbox\" id=\"motion-preference\" checked></label><button type=\"button\" class=\"button\" id=\"save-preferences\">Save</button></dialog>" +
    "<dialog class=\"lightbox\" id=\"lightbox\" aria-label=\"View image\"><button type=\"button\" class=\"dialog-close\" data-close aria-label=\"Close image\">×</button><img alt=\"\" id=\"lightbox-image\"></dialog>";
}
let content = '';
if (page === 'about') content = about();
else if (page === "/en/demo/mora/services") content = "<div class=\"page-title container\"><h1>Services</h1></div>" + serviceRows(false);
else if (page === "/en/demo/mora/projects") content = "<div class=\"page-title container\"><h1>Projects</h1></div>" + portfolio(true);
else if (page === "/en/demo/mora/contacts") content = contactPage();
else if (page === "/en/demo/mora/project") content = projectPage();
else if (page === "/en/demo/mora/service") content = servicePage();
else if (page === "/en/demo/mora/legal") content = legalPage();
qs('#site').innerHTML = header() + '<main class="page-main page-' + page + '" id="content">' + content + discussion() + '</main>' + footer();
document.documentElement.classList.add('ready');

let preferences = null;
const stored = localStorage.getItem('mora-preferences');
if (stored) { try { preferences = JSON.parse(stored); } catch (error) { console.warn("Mora: Browser settings are not formatted correctly."); } }
function motionAllowed() { return !still && !reduced.matches && preferences?.motion !== false; }
let animationContext;
function setupMotion() {
  finishHeroTransition();
  if (animationContext) animationContext.revert();
  document.documentElement.classList.toggle('no-motion', !motionAllowed());
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') { console.error("Mora: the animation library did not load."); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (!motionAllowed()) return;
  animationContext = gsap.context(() => {
    gsap.from('.site-header', {opacity:0,duration:2,delay:.5,ease:'power1.out'});
    if (qs('.hero-section')) {
      const entrance=gsap.timeline({defaults:{ease:'power3.out'}});
      entrance.from('.hero-line>span',{yPercent:105,duration:.9,stagger:.12},.4)
        .from('.hero-eyebrow,.hero-lead,.hero-controls,.hero-description,.hero-actions',{opacity:0,duration:.7,stagger:.06},.55)
        .from('.hero-picture',{clipPath:'inset(0 0 100% 0)',duration:1.15,ease:'power3.inOut'},.65)
        .from('.hero-hotspot',{opacity:0,scale:.75,duration:.5,stagger:.07},1.55);
    }
    qsa('.reveal').forEach(element => gsap.from(element, {opacity:0,duration:2,delay:element.classList.contains('delayed')?1:0,ease:'power1.out',scrollTrigger:{trigger:element,start:'top 95%',once:true}}));
    qsa('[data-count]').forEach(element => { const value = Number(element.dataset.count); const counter = {value:0}; gsap.to(counter, {value,duration:2,ease:'power1.out',onStart:()=>{element.textContent='0';},onUpdate:()=>{element.textContent=String(Math.round(counter.value));},onComplete:()=>{element.textContent=String(value);},scrollTrigger:{trigger:element,start:'top 98%',once:true}}); });
  });
}
let heroIndex = 0, heroRequest = 0, heroTween = null;
const heroPanel = qs('#hero-panel');
let heroPointIndex = 0;
const heroAnnotation = heroPanel ? document.createElement('div') : null;
if (heroAnnotation) {
  heroAnnotation.className='hero-annotation';heroAnnotation.id='hero-annotation';heroAnnotation.hidden=true;
  heroAnnotation.setAttribute('role','status');
  heroAnnotation.innerHTML='<strong></strong><p></p>';
  qs('.hero-stage').append(heroAnnotation);
  qsa('[data-hero-point]').forEach(pin=>{
    pin.querySelector('span').textContent='';
    pin.setAttribute('aria-controls','hero-annotation');pin.setAttribute('aria-expanded','false');
  });
}
function positionHeroAnnotation() {
  if (!heroAnnotation || heroAnnotation.hidden) return;
  const stage=qs('.hero-stage').getBoundingClientRect();
  const pin=qsa('[data-hero-point]')[heroPointIndex].getBoundingClientRect();
  const box=heroAnnotation.getBoundingClientRect(), margin=12, gap=12;
  const cx=pin.left+pin.width/2-stage.left;
  const left=Math.max(margin,Math.min(cx-box.width/2,stage.width-box.width-margin));
  const clampTop=value=>Math.max(margin,Math.min(value,stage.height-box.height-margin));
  const candidates=[{side:'above',top:clampTop(pin.top-stage.top-gap-box.height)},{side:'below',top:clampTop(pin.bottom-stage.top+gap)}];
  const pins=qsa('[data-hero-point]').map(button=>button.getBoundingClientRect());
  const score=choice=>pins.reduce((total,r)=>{
    const x=r.left+r.width/2-stage.left,y=r.top+r.height/2-stage.top;
    const covered=x>=left&&x<=left+box.width&&y>=choice.top&&y<=choice.top+box.height;
    return total+(covered?1000:0);
  },0);
  const choice=candidates.reduce((best,next)=>score(next)<score(best)?next:best);
  heroAnnotation.style.left=left+'px';
  heroAnnotation.style.top=choice.top+'px';
  heroAnnotation.style.setProperty('--pointer-x',Math.max(16,Math.min(cx-left,box.width-16))+'px');
  heroAnnotation.dataset.side=choice.side;
}
function closeHeroAnnotation() {
  if(!heroAnnotation)return;
  heroAnnotation.hidden=true;
  qsa('[data-hero-point]').forEach(pin=>{pin.classList.remove('selected');pin.setAttribute('aria-pressed','false');pin.setAttribute('aria-expanded','false');});
}
function finishHeroTransition() {
  if (heroTween) { heroTween.progress(1); heroTween.kill(); heroTween = null; }
}
function selectHeroPoint(index, open=true) {
  if (!heroPanel) return;
  const point = heroScenes[heroIndex].points[index];
  if (!point) return;
  heroPointIndex=index;
  qsa('[data-hero-point]').forEach((button,i)=>{
    button.classList.toggle('selected',open&&i===index);
    button.setAttribute('aria-pressed',String(open&&i===index));
    button.setAttribute('aria-expanded',String(open&&i===index));
  });
  qs('#hero-point-title').textContent=point.title;
  qs('#hero-point-text').textContent=point.text;
  qs('.hero-photo-note').textContent=point.title;
  qs('.hero-photo-note').hidden=true;
  heroAnnotation.querySelector('strong').textContent=point.title;
  heroAnnotation.querySelector('p').textContent=point.text;
  heroAnnotation.hidden=!open;
  positionHeroAnnotation();
}
async function selectHeroScene(index) {
  if (!heroPanel || !Number.isInteger(index) || !heroScenes[index]) return;
  const request=++heroRequest;
  qsa('.hero-tab').forEach(button=>button.classList.remove('loading'));
  qs('.hero-image-error').hidden=true;
  if(index===heroIndex){heroPanel.setAttribute('aria-busy','false');return;}
  const scene=heroScenes[index], button=qs('[data-hero-scene="'+index+'"]');
  const error=qs('.hero-image-error');
  error.hidden=true;heroPanel.setAttribute('aria-busy','true');button.classList.add('loading');
  const nextImage=new Image();
  nextImage.src="/demo/mora/assets/"+scene.image+'.webp';
  try { await nextImage.decode(); }
  catch (cause) {
    if(request!==heroRequest)return;
    heroPanel.setAttribute('aria-busy','false');button.classList.remove('loading');
    error.textContent="Failed to load image. Select the garden again.";error.hidden=false;
    return;
  }
  if(request!==heroRequest)return;
  finishHeroTransition();
  if (typeof gsap!=='undefined') { gsap.killTweensOf('.hero-picture');gsap.set('.hero-picture',{clipPath:'none'}); }
  const picture=qs('#hero-project-link'), oldImages=qsa('img',picture);
  nextImage.className='hero-image';nextImage.alt=scene.project.title+". Author's concept of a private garden";
  nextImage.width=1536;nextImage.height=1024;nextImage.decoding='async';
  picture.append(nextImage);heroIndex=index;
  const href="/en/demo/mora/project?id="+scene.id;
  picture.href=href;picture.setAttribute('aria-label',"Open concept "+scene.project.title);
  qs('#hero-caption-link').href=href;qs('#hero-project-title').textContent=scene.project.title;
  qs('#hero-project-area').textContent=scene.project.area+" / author's concept";
  qs('#hero-description').textContent=scene.copy;
  heroPanel.setAttribute('aria-labelledby','hero-tab-'+scene.id);
  qsa('.hero-tab').forEach((tab,i)=>{const selected=i===index;tab.classList.toggle('selected',selected);tab.classList.remove('loading');tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;});
  qsa('[data-hero-point]').forEach((pin,i)=>{
    const point=scene.points[i];pin.style.setProperty('--point-x',point.x+'%');pin.style.setProperty('--point-y',point.y+'%');pin.setAttribute('aria-label',point.title);
  });
  selectHeroPoint(0,false);heroPanel.setAttribute('aria-busy','false');
  const removePrevious=()=>oldImages.forEach(img=>img.remove());
  if(motionAllowed() && typeof gsap!=='undefined'){
    heroTween=gsap.fromTo(nextImage,{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.65,ease:'power3.inOut',onComplete:removePrevious});
  } else removePrevious();
}
qsa('[data-hero-scene]').forEach((tab,index)=>{
  tab.addEventListener('click',()=>selectHeroScene(index));
  tab.addEventListener('keydown',event=>{
    let next=index;
    if(event.key==='ArrowRight')next=(index+1)%heroScenes.length;
    else if(event.key==='ArrowLeft')next=(index+heroScenes.length-1)%heroScenes.length;
    else if(event.key==='Home')next=0;
    else if(event.key==='End')next=heroScenes.length-1;
    else return;
    event.preventDefault();qs('[data-hero-scene="'+next+'"]').focus();selectHeroScene(next);
  });
});
qsa('[data-hero-point]').forEach(pin=>pin.addEventListener('click',()=>selectHeroPoint(Number(pin.dataset.heroPoint),pin.getAttribute('aria-expanded')!=='true')));
if(heroPanel){
  selectHeroPoint(0,false);
  heroPanel.addEventListener('keydown',event=>{if(event.key==='Escape')closeHeroAnnotation();});
  new ResizeObserver(positionHeroAnnotation).observe(qs('.hero-stage'));
}
const sentinelObserver = new IntersectionObserver(entries => qs('.site-header').classList.toggle('compact', !entries[0].isIntersecting));
sentinelObserver.observe(qs('.top-sentinel'));
const menu = qs('#mobile-menu');
const menuToggle = qs('.menu-toggle');
function closeMenu() { menu.close(); menuToggle.setAttribute('aria-expanded','false'); }
menuToggle.addEventListener('click',()=>{menu.showModal();menuToggle.setAttribute('aria-expanded','true');});
qs('.menu-close').addEventListener('click',closeMenu);
qs('.menu-discuss').addEventListener('click',closeMenu);
menu.addEventListener('close',()=>menuToggle.setAttribute('aria-expanded','false'));
matchMedia('(min-width:1025px)').addEventListener('change',event=>{if(event.matches && menu.open) closeMenu();});
qsa('dialog [data-close]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
qsa('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}));

let slideIndex = 0, slideTimer, sliderPaused = false, dragOrigin = null;
const sliderWindow = qs('.slider-window'), track = qs('.slider-track');
function scheduleSlide(delay = 2000) {
  clearTimeout(slideTimer);
  if (!track || !motionAllowed() || sliderPaused || document.hidden) return;
  slideTimer = setTimeout(()=>goSlide((slideIndex+1)%slides.length),delay);
}
function goSlide(index) {
  if (!track) return;
  slideIndex = Math.max(0,Math.min(slides.length-1,index));
  track.style.transform = 'translate3d(-' + slideIndex*100 + '%,0,0)';
  qs('#slide-count').textContent = (slideIndex+1) + ' / 3';
  qs('#slide-label').textContent = slides[slideIndex].label;
  qsa('.slide').forEach((element,i)=>element.setAttribute('aria-hidden',String(i!==slideIndex)));
  qsa('[data-slide]').forEach((button,i)=>{button.setAttribute('aria-pressed',String(i===slideIndex));button.classList.toggle('filled',i<=slideIndex);});
  scheduleSlide(3000);
}
if (track) {
  goSlide(0); scheduleSlide();
  qsa('[data-slide]').forEach(button=>button.addEventListener('click',()=>goSlide(Number(button.dataset.slide))));
  qs('.slider-pause').addEventListener('click',event=>{sliderPaused=!sliderPaused;event.currentTarget.setAttribute('aria-pressed',String(sliderPaused));event.currentTarget.textContent=sliderPaused?"Continue":"Suspend";scheduleSlide();});
  sliderWindow.addEventListener('keydown',event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();goSlide(slideIndex+(event.key==='ArrowRight'?1:-1));}});
  sliderWindow.addEventListener('pointerdown',event=>{dragOrigin=event.clientX;clearTimeout(slideTimer);sliderWindow.setPointerCapture(event.pointerId);track.classList.add('dragging');});
  sliderWindow.addEventListener('pointermove',event=>{if(dragOrigin===null)return;track.style.transform='translate3d(calc(-' + slideIndex*100 + '% + ' + (event.clientX-dragOrigin) + 'px),0,0)';});
  function endDrag(event) { if(dragOrigin===null)return;const distance=event.clientX-dragOrigin;dragOrigin=null;track.classList.remove('dragging');goSlide(slideIndex+(Math.abs(distance)>45?(distance<0?1:-1):0)); }
  sliderWindow.addEventListener('pointerup',endDrag);
  sliderWindow.addEventListener('pointercancel',event=>{dragOrigin=null;track.classList.remove('dragging');goSlide(slideIndex);});
  document.addEventListener('visibilitychange',()=>scheduleSlide());
}
qsa('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  const filter=button.dataset.filter;
  qsa('[data-filter]').forEach(item=>{const selected=item===button;item.classList.toggle('selected',selected);item.setAttribute('aria-pressed',String(selected));});
  qsa('.project-card').forEach(item=>{item.hidden=filter!=='all'&&item.dataset.category!==filter;});
  qsa('.project-column').forEach(column=>{column.hidden=!qs('.project-card:not([hidden])',column);});
  const count=qsa('.project-card:not([hidden])').length;
  qs('.portfolio-note').textContent=filter==='all'?"Showing all 4 concepts":"Projects found: "+count;
  if (typeof ScrollTrigger!=='undefined') ScrollTrigger.refresh();
}));
qsa('[data-lightbox]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();qs('#lightbox-image').src=link.href;qs('#lightbox-image').alt=qs('img',link).alt;qs('#lightbox').showModal();}));

const form = qs('#project-form'), phone = qs('#client-phone');
const clientName = qs('#client-name');
clientName.addEventListener('input',()=>clientName.setCustomValidity(''));
function formatPhone(raw) {
  let digits=raw.replace(/\D/g,'');
  if(digits.startsWith('7')||digits.startsWith('8'))digits=digits.slice(1);
  digits=digits.slice(0,10);
  if(!digits)return '';
  return '+7 ('+digits.slice(0,3)+(digits.length>=3?') ':'')+digits.slice(3,6)+(digits.length>6?'-'+digits.slice(6,8):'')+(digits.length>8?'-'+digits.slice(8,10):'');
}
phone.addEventListener('input',()=>{phone.value=formatPhone(phone.value);phone.setCustomValidity('');});
phone.addEventListener('focus',()=>{phone.placeholder='+7 (___) ___-__-__';});
phone.addEventListener('blur',()=>{phone.placeholder="Phone number";});
form.addEventListener('invalid',()=>{qs('#form-error').textContent="Fill in your name and phone number, select a direction and mark your consent.";},true);
let briefText='';
function downloadBrief() {
  const url=URL.createObjectURL(new Blob(['\uFEFF',briefText],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='mora-project-brief.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
form.addEventListener('submit',event=>{
  event.preventDefault();
  if(!clientName.value.trim()){clientName.setCustomValidity("Please provide a name.");clientName.reportValidity();qs('#form-error').textContent="Please provide a name.";return;}
  if(phone.value.replace(/\D/g,'').length!==11){phone.setCustomValidity("Enter a 10-digit number after +7.");phone.reportValidity();qs('#form-error').textContent="Check the phone number.";return;}
  if(!form.reportValidity())return;
  const data=new FormData(form);
  briefText=["MORA / Project Brief",'',"Name: "+data.get('name').trim(),"Phone: "+data.get('phone'),"Direction: "+data.get('direction'),"Comment: "+(data.get('comment').trim()||"Not specified yet"),'',"The data is saved only in this file.","Stack concept work."].join('\n');
  downloadBrief();
  qs('#form-error').textContent='';
  qs('#response-text').textContent="The brief is ready. Save it, add a site plan and use it to discuss the future of the garden. The data remains on your device.";
  qs('#download-again').hidden=false;
  qs('.speech').classList.add('success');
});
qs('#download-again').addEventListener('click',downloadBrief);
const cookieBanner=qs('.cookie-banner'), cookieShade=qs('.cookie-shade'), preferencesDialog=qs('#preferences-dialog');
if(!preferences && !still){cookieBanner.hidden=false;cookieShade.hidden=false;}
function closeBanner(){cookieBanner.hidden=true;cookieShade.hidden=true;}
function openPreferences(){
  qs('#motion-preference').checked=preferences?.motion!==false && !reduced.matches;
  qs('#motion-preference').disabled=reduced.matches;
  preferencesDialog.showModal();
}
function applyPreferences(value,persist) {
  preferences=value;
  if(persist)localStorage.setItem('mora-preferences',JSON.stringify(value));
  closeBanner();setupMotion();scheduleSlide();
}
qsa('[data-cookie-settings]').forEach(button=>button.addEventListener('click',openPreferences));
qsa('[data-preferences]').forEach(button=>button.addEventListener('click',()=>applyPreferences({motion:true},button.dataset.preferences==='accept')));
qs('#save-preferences').addEventListener('click',()=>{applyPreferences({motion:qs('#motion-preference').checked},true);preferencesDialog.close();});
const copyLink=qs('[data-contact-copy]');
if(copyLink) copyLink.addEventListener('click',async()=>{
  try { await navigator.clipboard.writeText(location.href);qs('#copy-status').textContent="Link copied."; }
  catch(error){qs('#copy-status').textContent="Failed to copy link. You can copy the address from the browser bar.";}
});
const transition=qs('.page-transition');
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');
  if(!link || event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.hasAttribute('download') || link.hasAttribute('data-lightbox'))return;
  const url=new URL(link.href);
  if(url.origin!==location.origin || !url.pathname.endsWith('.html') || (url.pathname===location.pathname && url.search===location.search))return;
  if(!motionAllowed())return;
  event.preventDefault();transition.classList.add('leaving');transition.setAttribute('aria-hidden','false');setTimeout(()=>location.assign(url.href),500);
});
window.addEventListener('pageshow',event=>{if(event.persisted){transition.classList.remove('leaving');transition.classList.add('entered');setupMotion();scheduleSlide();}});
window.addEventListener('pagehide',()=>{clearTimeout(slideTimer);++heroRequest;finishHeroTransition();if(animationContext)animationContext.revert();});
reduced.addEventListener('change',()=>{setupMotion();scheduleSlide();});
document.fonts.ready.then(()=>{
  setupMotion();
  if(still||!motionAllowed())transition.classList.add('entered');
  else setTimeout(()=>transition.classList.add('entered'),500);
  transition.setAttribute('aria-hidden','true');
  if(query.get('at')){const target=document.getElementById(query.get('at'));if(target)target.scrollIntoView({behavior:'instant',block:'start'});}
});
window.Mora={goSlide,formatPhone,services,projects,selectHeroScene,get heroIndex(){return heroIndex;},get slideIndex(){return slideIndex;},get motion(){return motionAllowed();}};
