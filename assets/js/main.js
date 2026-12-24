/* =========================================================================
   Golam Murad — personal site
   Vanilla JS, no dependencies, no build step.

   TO ADD A NEWS ITEM        add one object to the NEWS array below.
   TO ADD A PUBLICATION      add one object to the PUBLICATIONS array below.

   The page must also read correctly with JavaScript disabled, so index.html
   carries a <noscript> copy of both lists. If you add an entry here, add a
   matching line to the <noscript> block in index.html. See README.md.
   ========================================================================= */

/* ===========================================================================
   NEWS — newest first. `date` is the label shown on the left.
   =========================================================================== */

const NEWS = [
  {
    date: 'Dec 2026',
    html: 'Preprint on flood impacts to essential facilities and access to services in Louisiana ' +
          'posted to <a href="https://doi.org/10.31223/X5BK0C" rel="noopener">EarthArXiv</a>.'
  },
  {
    date: 'Dec 2026',
    html: 'Our paper on calibrated Bayesian neural networks for screening ultra-high-performance ' +
          'concrete mixes was published in ' +
          '<a href="https://doi.org/10.1007/s43621-026-05563-x" rel="noopener">Discover Sustainability</a>.'
  },
  {
    date: 'Nov 2026',
    html: '<strong>Third place</strong> for <a href="#hospital-access-award">Flood Disruption to Hospital Access in Louisiana</a>, mapping flood impacts on hospital access statewide.'
  },
  {
    date: 'Aug 2026',
    html: 'Started my PhD in River-Coastal Science and Engineering at Tulane University, ' +
          'joining the Hydroinformatics Lab as a Graduate Research Assistant.'
  },
  {
    date: 'Jun 2026',
    html: 'Our paper on stochastic physics-informed neural networks for consolidation ' +
          'parameter estimation was accepted at <a href="#publications">APMCE 2026</a> (IEB, Dhaka).'
  },
  {
    date: '2026',
    html: 'Preprint on spatial sparsity-aware explainable deep learning for landslide ' +
          'susceptibility mapping posted to ' +
          '<a href="https://doi.org/10.31223/X52J42" rel="noopener">EarthArXiv</a>; ' +
          'under review at Canadian Geotechnical Journal.'
  },
  {
    date: '2026',
    html: 'Preprint on uncertainty-aware Bayesian machine learning for landslide susceptibility ' +
          'in the Chattogram metropolitan hill system posted to ' +
          '<a href="https://doi.org/10.31223/X55J40" rel="noopener">EarthArXiv</a>.'
  },
  {
    date: '2026',
    html: 'Paper on machine learning and explainable AI for vegetation dynamics under review ' +
          'at Environmental Monitoring and Assessment.'
  },
  {
    date: 'Dec 2025',
    html: 'Presented our landslide inventory and hotspot analysis of the Chittagong Hill Tracts ' +
          'at ICCERI 2025, RUET, Rajshahi.'
  },
  {
    date: 'Dec 2025',
    html: 'Joined Soil Profile as a Research Engineer, working on landslide and liquefaction ' +
          'assessment for the Chittagong Metropolitan Area.'
  },
  {
    date: 'Jul 2025',
    html: 'Completed my B.Sc. in Civil Engineering at Chittagong University of Engineering &amp; Technology.'
  },
  {
    date: '2025',
    html: 'Presented deep learning-based landslide susceptibility assessment of Rangamati Hill ' +
          'District at ICERIE 2025, SUST, Sylhet.'
  },
  {
    date: 'Dec 2024',
    html: 'Industrial internship at the Bangladesh Water Development Board.'
  }
];

const NEWS_VISIBLE = 6;   // how many entries show before "Show more"

/* ===========================================================================
   PUBLICATIONS — newest first; grouped by `year` automatically.

   One object per paper:
     year      number, used for grouping
     title     string
     authors   array of names, exactly as published. Use ME for your own name
               so it renders bold.
     venue     string
     status    optional — 'Preprint', 'Under review at X', 'Accepted at X'
     topics    list of TOPICS keys (below), for the filter
     icon      id of a pixel icon in index.html's sprite (px-*). Draw new ones in
               scripts/make_dot_art.py. Defaults to 'px-access'.
     teaser    optional — path to a real figure from the paper, shown instead of
               the icon: a 16:9 JPG with foo-480.webp and foo-960.webp beside it.
     teaserAlt alt text for the teaser; required whenever `teaser` is set.
     links     optional — { paper, code, doi, arxiv, slides, ... }
     abstract  optional string
     bibtex    optional string
   =========================================================================== */

const ME = 'Golam Murad';

const PUBLICATIONS = [
  {
    year: 2026,
    title: 'Flood Impacts on Essential Facilities and Access to Services in Louisiana',
    authors: [ME, 'Omer Mermer', 'Ibrahim Demir'],
    venue: 'EarthArXiv preprint',
    icon: 'px-access',
    topics: ['flood'],
    links: {
      paper: 'https://eartharxiv.org/repository/view/16820/',
      doi: 'https://doi.org/10.31223/X5BK0C'
    },
    abstract:
      'Flooding can sever access to critical infrastructure including hospitals, fire stations, and ' +
      'schools even when the facilities themselves remain undamaged. This study introduces a ' +
      'statewide, depth-based framework that links essential-facility functionality to road-network ' +
      'accessibility across the 64 parishes of Louisiana (road access measured in 57). For the ' +
      '100-yr and 500-yr scenarios, coastal and inland flood depths were analyzed together per ' +
      'scenario, with the coastal depth taking priority where available. For 5,218 facilities of ' +
      'nine types, flood-zone exposure, depth, HAZUS functionality, restoration time, and damage ' +
      'were assessed. Routing accounted for road closures and facility functionality. Drive times ' +
      'between assessed blocks and working facilities were compared with dry-day times and service- ' +
      'specific targets. At the 100-yr level, 644 facilities are flooded at 0.5 ft or more, and 518 ' +
      'become non-functional, 340 of them in the coastal zone. Across the five building types, ' +
      'direct damages are estimated at approximately USD 2.0 billion (2022 dollars), while maximum ' +
      'restoration times total 261,780 facility-days, inclusive of flooded structures that remain ' +
      'functional. About 651,000 people, 15.0% of the assessed population in the study region, ' +
      'exceed the drive-time target for hospital care or lose all routes within the search limit. ' +
      'The corresponding counts for fire stations, EMS and schools are about 556,000 and 588,000, ' +
      'respectively. With facility function judged from building depth alone, road closures ' +
      'reproduce nearly all of this loss. The share with hospital access loss is lowest in the most ' +
      'socially vulnerable quartile, and Houma–Bayou Cane–Thibodaux has the highest share of non- ' +
      'functional facilities among the 10 metro areas. It also has the highest share of assessed ' +
      'residents with hospital access loss among areas ranked for access. Flood mitigation planning ' +
      'should therefore consider both facilities and the roads that serve them.',
    bibtex:
`@misc{murad2026louisiana,
  title     = {Flood Impacts on Essential Facilities and Access to Services in Louisiana},
  author    = {Murad, Golam and Mermer, Omer and Demir, Ibrahim},
  year      = {2026},
  publisher = {EarthArXiv},
  doi       = {10.31223/X5BK0C},
  note      = {Preprint}
}`
  },

  {
    year: 2026,
    title: 'Leave Publication Out Evaluation and Probabilistic Candidate Screening of Ultra High ' +
           'Performance Concrete Mixes Using a Calibrated Bayesian Neural Network Ensemble',
    authors: ['Shotabdy Chowdhury Srabony', ME, 'G. M. Sadiqul Islam'],
    venue: 'Discover Sustainability',
    status: 'Journal article',
    icon: 'px-cube',
    topics: ['uncertainty', 'validation'],
    links: {
      doi: 'https://doi.org/10.1007/s43621-026-05563-x'
    },
    abstract:
      'ACI 239R-18 specifies a minimum 28-day compressive strength of 150 MPa for ultra-high- ' +
      'performance concrete (UHPC), along with durability and tensile requirements. However, the ' +
      'design of such mixes still relies on laboratory trials. This study examined the feasibility ' +
      'of predicting and screening UHPC mixes using a calibrated Bayesian neural network trained on ' +
      'studies not included in its training data. A five-member gated residual network Bayesian ' +
      'neural network (GRN-BNN) ensemble with Monte Carlo dropout, a Student-t likelihood, and ' +
      'Student-t temperature scaling was trained on 1,927 mixes from 161 publications. It was ' +
      'compared on identical folds with deep ensembles, conformal prediction, quantile regression, ' +
      'a Gaussian process, and gradient-boosted trees. In a random five-fold validation, the ' +
      'ensemble achieved an RMSE of 14.9 MPa (R² = 0.835). With the whole publications withheld, ' +
      'RMSE increased to 27.2 MPa (R² = 0.449). CatBoost gave the highest point accuracy (R² = ' +
      '0.539). However, the paired difference was not statistically significant (ΔR² = +0.090, 95% ' +
      'CI -0.021 to +0.225), and it generalized better to publications from 2023 to 2025. ' +
      'Calibration covered nominal 95% intervals from 0.676 to 0.959, at a mean width of 148.9 MPa. ' +
      'The predictive spread tracked error under random splitting (Spearman ρ = 0.43) but not ' +
      'across publications (ρ = 0.02). Therefore, it does not indicate which individual mix is more ' +
      'reliable. Within held-out publications, the ensemble ordered 75.5% of mix pairs correctly, ' +
      'against 62.8% for a fiber-dosage rule. A multi-start SLSQP routine returned candidate mixes ' +
      'for target strengths of 120 to 200 MPa, and nearby measured mixes supported the predicted ' +
      'strengths only at 150 MPa. Curing temperature and fiber dosage were found to be the most ' +
      'important features in the model.',
    bibtex:
`@article{srabony2026uhpc,
  title   = {Leave publication out evaluation and probabilistic candidate screening of
             ultra high performance concrete mixes using a calibrated Bayesian neural
             network ensemble},
  author  = {Srabony, Shotabdy Chowdhury and Murad, Golam and Islam, G. M. Sadiqul},
  journal = {Discover Sustainability},
  year    = {2026},
  doi     = {10.1007/s43621-026-05563-x}
}`
  },

  {
    year: 2026,
    title: 'Enhancing the Generalization of Flood Susceptibility Models: A Leakage-Aware ' +
           'Ensemble Framework for Deltaic Landscapes',
    authors: ['Shafiq Mahmud', ME, 'Md. Aftabur Rahman'],
    venue: 'EarthArXiv preprint',
    status: 'Preprint',
    icon: 'px-flood',
    topics: ['flood', 'validation', 'remote'],
    links: {
      paper: 'assets/papers/leakage-aware-flood-susceptibility-2026.pdf',
      doi: 'https://doi.org/10.31223/X5JJ5S',
      code: 'https://github.com/murad-geoAi/ml_flood_susceptibility_mapping'
    },
    abstract:
      'Flood susceptibility mapping is a cornerstone of disaster risk reduction in low-lying deltaic ' +
      'regions, yet conventional machine learning applications frequently suffer from spatial data ' +
      'leakage, producing inflated performance metrics and unreliable hazard predictions. This study ' +
      'develops a leakage-aware machine learning framework for the Greater Noakhali region of ' +
      'Bangladesh. Using a flood inventory derived from Sentinel-1 SAR imagery of the catastrophic ' +
      'August 2024 event, twelve spatially explicit topographic, hydrological and anthropogenic ' +
      'conditioning factors were integrated, and eight ensemble algorithms were evaluated under a ' +
      '10-fold blocked spatial cross-validation strategy. The spatially constrained evaluation gave ' +
      'realistic performance estimates in contrast to the optimistic ROC-AUC values typical of random ' +
      'splits, with random forest showing the highest generalization (ROC-AUC = 0.627) and XGBoost the ' +
      'best precision-recall balance (F1 = 0.451). SHAP analysis identified land use, vegetation ' +
      'density (NDVI) and drainage density as the primary drivers of flood susceptibility in this ' +
      'coastal tract.',
    bibtex:
`@article{mahmud2026flood,
  title   = {Enhancing the Generalization of Flood Susceptibility Models: A
             Leakage-Aware Ensemble Framework for Deltaic Landscapes},
  author  = {Mahmud, Shafiq and Murad, Golam and Rahman, Md. Aftabur},
  journal = {EarthArXiv preprint},
  year    = {2026},
  doi     = {10.31223/X5JJ5S}
}`
  },

  {
    year: 2026,
    title: 'Spatial Sparsity-Aware Explainable Deep Learning-Based Landslide Susceptibility ' +
           'Mapping: Application to a Hill District, Bangladesh',
    authors: [ME, 'Md. Aftabur Rahman', 'Hideaki Yasuhara'],
    venue: 'EarthArXiv preprint',
    status: 'Under review at Canadian Geotechnical Journal',
    icon: 'px-sparse',
    topics: ['landslide', 'validation'],
    links: {
      paper: 'assets/papers/sparsity-aware-lsm-rangamati-2026.pdf',
      doi: 'https://doi.org/10.31223/X52J42',
      code: 'https://github.com/murad-geoAi/DL_Application_for_Landslide_Susceptibility_Mapping'
    },
    abstract:
      'Landslide susceptibility mapping is a critical disaster risk management tool in mountainous ' +
      'regions, particularly in developing countries and in regions where development is ongoing or ' +
      'planned. This research introduces an approach that addresses the persistent challenge of spatial ' +
      'sparsity in landslide datasets, where strong monitoring of hill slopes is seldom available. The ' +
      'framework first quantifies spatial sparsity through Voronoi-based clustering and spatial ' +
      'autocorrelation metrics (Getis-Ord Gi* and Moran’s I), then implements sparsity mitigation ' +
      'using DBSCAN clustering and spatial density analysis. Twelve landslide conditioning factors ' +
      'derived from remote sensing data are examined, spanning topographic, hydrological and ' +
      'environmental variables. Three deep learning architectures — DNN, 1D-CNN and LSTM — ' +
      'are implemented on both the original and sparsity-mitigated datasets for Rangamati, the largest ' +
      'district of Bangladesh and part of the Chittagong Hill Tracts. The 1D-CNN applied to the ' +
      'sparsity-free dataset achieved an AUC of 0.9625, accuracy of 0.89, precision of 0.914 and an ' +
      'F1-score of 0.853. SHAP analysis provides insight into feature importance, demonstrating the ' +
      'contribution of spatial context features. The study shows that addressing spatial sparsity before ' +
      'applying deep learning substantially improves prediction reliability, while XAI techniques keep ' +
      'the model transparent enough for operational use in disaster risk management.',
    bibtex:
`@article{murad2026sparsity,
  title   = {Spatial Sparsity-Aware Explainable Deep Learning-Based Landslide
             Susceptibility Mapping: Application to a Hill District, Bangladesh},
  author  = {Murad, Golam and Rahman, Md. Aftabur and Yasuhara, Hideaki},
  journal = {EarthArXiv preprint},
  year    = {2026},
  doi     = {10.31223/X52J42},
  note    = {Under review at Canadian Geotechnical Journal}
}`
  },

  {
    year: 2026,
    title: 'Uncertainty-Aware Bayesian Machine Learning for Landslide Susceptibility Mapping in ' +
           'the Chattogram Metropolitan Hill System, Bangladesh',
    authors: [ME, 'Md. Aftabur Rahman', 'Shotabdy Chowdhury Srabony', 'Shafiq Mahmud'],
    venue: 'EarthArXiv preprint',
    status: 'Preprint',
    icon: 'px-curve',
    topics: ['landslide', 'uncertainty', 'validation'],
    links: {
      paper: 'assets/papers/bayesian-lsm-chattogram-2026.pdf',
      doi: 'https://doi.org/10.31223/X55J40',
      code: 'https://github.com/murad-geoAi/LSM_ChittagongMetropolitonArea'
    },
    abstract:
      'Landslide-prone hilly regions experiencing rapid urban expansion need susceptibility models ' +
      'that provide both robust predictive performance and transparent uncertainty estimates. This ' +
      'study develops an uncertainty-aware probabilistic framework for landslide susceptibility mapping ' +
      'in Bangladesh’s Chattogram metropolitan hill system, incorporating 14 geomorphological, ' +
      'hydrological, environmental and anthropogenic conditioning factors. Multicollinearity analysis ' +
      '(VIF and tolerance) verified the statistical stability of the predictors. Four classifiers were ' +
      'compared within a standardized preprocessing pipeline — Bayesian logistic regression, ' +
      'Gaussian process classifier, L2-regularized logistic regression and random forest — and ' +
      'evaluated using cross-validation, holdout testing and spatial block validation. Random forest ' +
      'gave the strongest discrimination (ROC-AUC = 0.866; MCC = 0.611) on the holdout set, while the ' +
      'Gaussian process classifier showed better probability calibration (ECE = 0.084) with competitive ' +
      'discrimination (ROC-AUC = 0.821). Susceptibility and uncertainty were combined in a 3×3 ' +
      'scheme to visualize hazard alongside confidence: 78.71% of landslides fell in the Very High ' +
      'class, covering only 9.47% of the area (SCAI = 0.12).',
    bibtex:
`@article{murad2026bayesian,
  title   = {Uncertainty-Aware Bayesian Machine Learning for Landslide Susceptibility
             Mapping in the Chattogram Metropolitan Hill System, Bangladesh},
  author  = {Murad, Golam and Rahman, Md. Aftabur and Srabony, Shotabdy Chowdhury
             and Mahmud, Shafiq},
  journal = {EarthArXiv preprint},
  year    = {2026},
  doi     = {10.31223/X55J40}
}`
  },

  {
    year: 2026,
    title: 'Stochastic Physics-Informed Neural Network with MC Dropout for Estimating ' +
           'Consolidation Parameters',
    authors: [ME, 'Shotabdy Chowdhury Srabony', 'Debajit Das Gupta', 'Md. Aftabur Rahman'],
    venue: '6th Annual Paper Meet of the Civil Engineering Division, Institution of Engineers, ' +
           'Bangladesh (APMCE 2026), Dhaka',
    status: 'Accepted at APMCE 2026',
    icon: 'px-soil',
    topics: ['physics', 'uncertainty'],
    links: {
      paper: 'assets/papers/stochastic-pinn-consolidation-apmce-2026.pdf'
    },
    abstract:
      'Reliable estimation of the coefficient of consolidation is essential for settlement prediction, ' +
      'pore-pressure dissipation analysis and staged construction planning in soft ground engineering. ' +
      'Conventional oedometer-based methods and inverse back-analysis are costly, time-consuming and ' +
      'difficult to update when only sparse field measurements are available. This study develops a ' +
      'stochastic physics-informed neural network that embeds Terzaghi’s one-dimensional ' +
      'consolidation equation into the training loss and integrates Monte Carlo dropout for uncertainty ' +
      'quantification. The model estimates the coefficient of consolidation from only 50 synthetic ' +
      'sensor readings with added Gaussian noise, representing field-like monitoring constraints. The ' +
      'inverse PINN recovered the consolidation coefficient with high accuracy (1.2093 against a true ' +
      'value of 1.20; relative error 0.78%). Evaluation on a dense spatiotemporal grid yielded an MSE ' +
      'of 0.0088, RMSE of 0.0938 and MAE of 0.0679, and the Monte Carlo dropout intervals achieved ' +
      '94.67% coverage for nominal 95% bounds, indicating well-calibrated predictive uncertainty. The ' +
      'framework is a step toward GeoAI-assisted geotechnical monitoring and digital twin systems for ' +
      'soft ground engineering.',
    bibtex:
`@inproceedings{murad2026pinn,
  title     = {Stochastic Physics-Informed Neural Network with MC Dropout for
               Estimating Consolidation Parameters},
  author    = {Murad, Golam and Srabony, Shotabdy Chowdhury and Gupta, Debajit Das
               and Rahman, Md. Aftabur},
  booktitle = {Proceedings of the 6th Annual Paper Meet of the Civil Engineering
               Division, Institution of Engineers, Bangladesh (APMCE 2026)},
  address   = {Dhaka, Bangladesh},
  year      = {2026}
}`
  },

  {
    year: 2026,
    title: 'Advanced Machine Learning and Explainable AI for Predicting Vegetation Dynamics: ' +
           'A Case Study for Chittagong Division, Bangladesh',
    authors: [ME, 'Md. Aftabur Rahman', 'S. Das'],
    venue: 'Environmental Monitoring and Assessment',
    status: 'Under review at Environmental Monitoring and Assessment',
    icon: 'px-leaf',
    topics: ['validation', 'remote'],
    links: {
      code: 'https://github.com/murad-geoAi/Soft_Computing_for_NDVI_Prediction'
    },
    // No manuscript PDF available yet — abstract omitted rather than invented.
    abstract: null,
    bibtex:
`@unpublished{murad2026vegetation,
  title  = {Advanced Machine Learning and Explainable AI for Predicting Vegetation
            Dynamics: A Case Study for Chittagong Division, Bangladesh},
  author = {Murad, Golam and Rahman, Md. Aftabur and Das, S.},
  year   = {2026},
  note   = {Under review at Environmental Monitoring and Assessment}
}`
  },

  {
    year: 2025,
    title: 'Comprehensive Landslide Inventory and Hotspot Analysis in the Chittagong Hill Tracts ' +
           'of Southeastern Bangladesh',
    authors: [ME, 'Nawrin Nawar', 'Hamim Ashrafi', 'Debajit Das Gupta', 'Mukta Banu', 'Md. Aftabur Rahman'],
    venue: 'International Conference on Civil Engineering Research &amp; Innovations (ICCERI 2025), ' +
           'RUET, Rajshahi, Bangladesh',
    status: null,
    icon: 'px-pin',
    topics: ['landslide'],
    links: {
      paper: 'assets/papers/landslide-inventory-hotspot-icceri-2025.pdf'
    },
    abstract:
      'The Chittagong Hill Tracts of southeastern Bangladesh — the districts of Chittagong, ' +
      'Rangamati, Bandarban, Cox’s Bazar and Khagrachari — are acutely vulnerable to ' +
      'landslides due to rugged topography, intense precipitation and anthropogenic disturbances such ' +
      'as deforestation and unregulated hill cutting. This study develops a comprehensive landslide ' +
      'inventory map of 1,005 documented occurrences, integrating NASA’s global landslide ' +
      'inventory, peer-reviewed literature, field reports and UAV drone surveys. Using Getis-Ord Gi* ' +
      'within a GIS environment, the analysis delineates landslide hotspots and cold spots, revealing ' +
      'critical spatial heterogeneity in landslide distribution and indicating where field survey ' +
      'effort should be concentrated to collect further inventory points. The outputs support disaster ' +
      'risk reduction strategies, land-use regulation and resilient infrastructure planning in this ' +
      'high-risk region.',
    bibtex:
`@inproceedings{murad2025inventory,
  title     = {Comprehensive Landslide Inventory and Hotspot Analysis in the
               Chittagong Hill Tracts of Southeastern Bangladesh},
  author    = {Murad, Golam and Nawar, Nawrin and Ashrafi, Hamim and
               Gupta, Debajit Das and Banu, Mukta and Rahman, Md. Aftabur},
  booktitle = {Proceedings of the International Conference on Civil Engineering
               Research and Innovations (ICCERI 2025)},
  address   = {Rajshahi, Bangladesh},
  year      = {2025}
}`
  },

  {
    year: 2025,
    title: 'Landslide Susceptibility Assessment of Rangamati Hill District Using Deep Learning Method',
    authors: [ME, 'Md. Aftabur Rahman'],
    venue: '8th International Conference on Engineering Research, Innovation and Education ' +
           '(ICERIE 2025), SUST, Sylhet, Bangladesh',
    status: null,
    icon: 'px-slide',
    topics: ['landslide'],
    links: {
      paper: 'assets/papers/rangamati-dnn-lsm-icerie-2025.pdf',
      code: 'https://github.com/murad-geoAi/DL_Application_for_Landslide_Susceptibility_Mapping'
    },
    abstract:
      'Landslides are a major geological hazard in mountainous regions, and with roughly 10% of the ' +
      'land area of Bangladesh being hilly terrain, landslide-induced disasters are prominent there ' +
      'as well. As urbanization pushes development into hilly areas, susceptible regions need to be ' +
      'identified for safe and economical growth. This research develops a landslide susceptibility ' +
      'map for Rangamati district in the Chittagong Hill Tracts. Geologic and geotechnical parameters ' +
      'extracted through remote sensing form the initial dataset, and NASA landslide inventory maps ' +
      'are used to prepare synthesized datasets for validation. A deep neural network trained on 80% ' +
      'of the data and tested on the remaining 20% produced a susceptibility map with an accuracy of ' +
      '88% in terms of its statistical distribution, and the inventory map converges well with the ' +
      'susceptibility map, substantiating the developed procedure.',
    bibtex:
`@inproceedings{murad2025rangamati,
  title     = {Landslide Susceptibility Assessment of Rangamati Hill District
               Using Deep Learning Method},
  author    = {Murad, Golam and Rahman, Md. Aftabur},
  booktitle = {Proceedings of the 8th International Conference on Engineering
               Research, Innovation and Education (ICERIE 2025)},
  address   = {Sylhet, Bangladesh},
  year      = {2025}
}`
  }
];

/* Topics a paper can carry, in the order the filter shows them. The keys match
   data-topic on the "What I work on" list in index.html. */
const TOPICS = {
  flood:       'Floods',
  landslide:   'Landslides',
  uncertainty: 'Uncertainty',
  validation:  'Explainability and validation',
  physics:     'Physics-informed',
  remote:      'Remote sensing'
};

/* ===========================================================================
   Everything below is rendering and interaction. You should not need to edit it.
   =========================================================================== */

(function () {
  'use strict';

  /** Escape text destined for an HTML context. */
  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let uid = 0;
  const nextId = (prefix) => prefix + '-' + (++uid);

  /* ------------------------------ news ------------------------------ */

  function renderNews() {
    const list = document.getElementById('news-list');
    const toggle = document.getElementById('news-toggle');
    if (!list) return;

    list.innerHTML = NEWS.map(function (item, i) {
      return '<li' + (i >= NEWS_VISIBLE ? ' class="news-extra" hidden' : '') + '>' +
               '<span class="news-date">' + esc(item.date) + '</span>' +
               '<span class="news-body">' + item.html + '</span>' +
             '</li>';
    }).join('');

    if (!toggle || NEWS.length <= NEWS_VISIBLE) return;

    toggle.hidden = false;
    toggle.addEventListener('click', function () {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      list.querySelectorAll('.news-extra').forEach(function (li) {
        li.hidden = expanded;
      });
      toggle.setAttribute('aria-expanded', String(!expanded));
      toggle.textContent = expanded ? 'Show more' : 'Show less';
    });
  }

  /* -------------------------- publications -------------------------- */

  function authorLine(authors) {
    return authors.map(function (name) {
      return name === ME
        ? '<span class="me">' + esc(name) + '</span>'
        : esc(name);
    }).join(', ');
  }

  // Rendered widths: 22rem cap on mobile, 14rem column from 48em.
  const TEASER_SIZES = '(min-width: 48em) 14rem, 22rem';

  function teaserMarkup(pub) {
    if (pub.teaser) {
      // `foo.jpg` has resized siblings `foo-480.webp` and `foo-960.webp`
      // (1376x768 sources, so 16:9). The JPG is only a fallback.
      const base = pub.teaser.replace(/\.[a-z]+$/i, '');
      return '<figure class="pub-figure"><picture>' +
               '<source type="image/webp" sizes="' + TEASER_SIZES + '" srcset="' +
                 esc(base) + '-480.webp 480w, ' + esc(base) + '-960.webp 960w">' +
               '<img class="pub-teaser" src="' + esc(pub.teaser) + '" alt="' +
                 esc(pub.teaserAlt || '') + '" width="480" height="268" ' +
                 'loading="lazy" decoding="async">' +
             '</picture>' +
             '</figure>';
    }
    // No figure: a pixel-icon tile keeps the column aligned.
    return '<div class="pub-teaser pub-tile" aria-hidden="true"><svg focusable="false">' +
             '<use href="#' + esc(pub.icon || 'px-access') + '"/></svg></div>';
  }

  const LINK_LABELS = {
    paper:  'Paper',
    code:   'Code',
    doi:    'DOI',
    arxiv:  'arXiv',
    slides: 'Slides',
    poster: 'Poster',
    video:  'Video',
    data:   'Data'
  };

  /** The status tag, minus whatever the venue line already says. */
  function statusLabel(pub) {
    if (!pub.status) return null;
    if (pub.status === 'Preprint' && /preprint/i.test(pub.venue)) return null;
    // "Under review at X" / "Accepted at X" where the venue already names X.
    const m = /^(Under review|Accepted) at (.+)$/.exec(pub.status);
    if (m && pub.venue.indexOf(m[2]) !== -1) return m[1];
    return pub.status;
  }

  function renderPublication(pub) {
    const absId = nextId('abstract');
    const bibId = nextId('bibtex');
    const parts = [];

    parts.push('<article class="pub" data-reveal data-topics="' + esc((pub.topics || []).join(' ')) + '">');
    parts.push(teaserMarkup(pub));
    parts.push('<div class="pub-body">');

    // Title links to the paper, or failing that its DOI.
    const titleHtml = esc(pub.title);
    const titleHref = pub.links && (pub.links.paper || pub.links.doi);
    parts.push('<h3 class="pub-title">' +
      (titleHref
        ? '<a href="' + esc(titleHref) + '">' + titleHtml + '</a>'
        : titleHtml) +
      '</h3>');

    parts.push('<p class="pub-authors">' + authorLine(pub.authors) + '</p>');

    // `venue` may contain entities such as &amp;, so it is not escaped here.
    const status = statusLabel(pub);
    parts.push('<p class="pub-venue"><span>' + pub.venue + ', ' + pub.year + '</span>' +
      (status ? '<span class="tag">' + esc(status) + '</span>' : '') + '</p>');

    // Action row
    const actions = [];
    if (pub.links) {
      Object.keys(LINK_LABELS).forEach(function (key) {
        if (!pub.links[key]) return;
        const external = /^https?:/.test(pub.links[key]);
        actions.push('<a class="btn" href="' + esc(pub.links[key]) + '"' +
          (external ? ' rel="noopener"' : '') + '>' + LINK_LABELS[key] + '</a>');
      });
    }
    if (pub.abstract) {
      actions.push('<button type="button" class="btn js-toggle" aria-expanded="false" ' +
        'aria-controls="' + absId + '">Abstract</button>');
    }
    if (pub.bibtex) {
      actions.push('<button type="button" class="btn js-toggle" aria-expanded="false" ' +
        'aria-controls="' + bibId + '">BibTeX</button>');
    }
    if (actions.length) {
      parts.push('<div class="pub-actions">' + actions.join('') + '</div>');
    }

    if (pub.abstract) {
      parts.push('<div class="panel panel-abstract" id="' + absId + '" hidden>' +
        esc(pub.abstract) + '</div>');
    }
    if (pub.bibtex) {
      parts.push('<div class="panel panel-bibtex" id="' + bibId + '" hidden>' +
        '<button type="button" class="btn copy-btn">Copy</button>' +
        '<pre><code>' + esc(pub.bibtex) + '</code></pre></div>');
    }

    parts.push('</div></article>');
    return parts.join('');
  }

  function renderPublications() {
    const host = document.getElementById('publication-list');
    if (!host) return;

    // Group by year, newest first, preserving in-year order.
    const years = [];
    const byYear = {};
    PUBLICATIONS.forEach(function (pub) {
      if (!byYear[pub.year]) { byYear[pub.year] = []; years.push(pub.year); }
      byYear[pub.year].push(pub);
    });
    years.sort(function (a, b) { return b - a; });

    host.innerHTML = years.map(function (year) {
      return '<div class="pub-group"><h3 class="pub-year">' + year + '</h3>' +
             byYear[year].map(renderPublication).join('') + '</div>';
    }).join('');
  }

  /* --------------------------- paper filter --------------------------- */

  function wireFilter() {
    const bar = document.getElementById('pub-filter');
    const host = document.getElementById('publication-list');
    const count = document.getElementById('pub-count');
    if (!bar || !host) return;

    const tally = function (topic) {
      return PUBLICATIONS.filter(function (p) { return !topic || (p.topics || []).indexOf(topic) !== -1; }).length;
    };
    const chip = function (topic, label) {
      return '<button type="button" data-topic="' + topic + '" aria-pressed="' + !topic + '">' +
        esc(label) + ' <span>' + tally(topic) + '</span></button>';
    };
    bar.innerHTML = chip('', 'All') + Object.keys(TOPICS).filter(tally)
      .map(function (t) { return chip(t, TOPICS[t]); }).join('');
    bar.hidden = false;

    function apply(topic) {
      bar.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.topic === topic));
      });
      host.querySelectorAll('.pub').forEach(function (el) {
        el.hidden = topic !== '' && el.dataset.topics.split(' ').indexOf(topic) === -1;
      });
      host.querySelectorAll('.pub-group').forEach(function (g) {
        g.hidden = !g.querySelector('.pub:not([hidden])');
      });
      count.textContent = 'Showing ' + tally(topic) + ' of ' + PUBLICATIONS.length + ' papers';
    }
    bar.addEventListener('click', function (ev) {
      const b = ev.target.closest('button');
      if (b) apply(b.dataset.topic);
    });

    // Each line of "What I work on" leads to its papers.
    document.querySelectorAll('.interests [data-topic]').forEach(function (li) {
      const n = tally(li.dataset.topic);
      if (!n) return;
      const a = document.createElement('a');
      a.href = '#publications';
      a.textContent = n + (n === 1 ? ' paper' : ' papers');
      a.setAttribute('aria-label', a.textContent + ' on ' + TOPICS[li.dataset.topic].toLowerCase());
      a.addEventListener('click', function () { apply(li.dataset.topic); });
      li.appendChild(a);
    });
  }

  /* --------------------------- lead finding --------------------------- */

  // 434 dots of about 10,000 residents (651,000 is 15.0% of those assessed).
  // The flooded ones fill from the bottom, like water.
  function wireFinding() {
    const svg = document.getElementById('finding-dots');
    const pick = document.getElementById('finding-pick');
    const total = document.getElementById('finding-count');
    const service = document.getElementById('finding-service');
    if (!svg || !pick) return;

    const DOTS = 434, NS = 'http://www.w3.org/2000/svg';
    // Narrow screens get a taller field so the dots stay big enough to see.
    const cols = window.matchMedia('(min-width: 48em)').matches ? 62 : 31;
    const rows = DOTS / cols;
    svg.setAttribute('viewBox', '0 0 ' + cols + ' ' + rows);
    svg.textContent = '';
    const dots = [];
    for (let i = 0; i < DOTS; i++) {          // bottom row first, left to right
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', i % cols + .5);
      c.setAttribute('cy', rows - Math.floor(i / cols) - .5);
      c.setAttribute('r', .36);
      c.style.transitionDelay = (i % cols) * (360 / cols) + Math.floor(i / cols) * 90 + 'ms';
      svg.appendChild(c);
      dots.push(c);
    }
    function flood(thousands) {
      dots.forEach(function (c, i) { c.setAttribute('class', i < Math.round(thousands / 10) ? 'wet' : 'dry'); });
    }

    let current = 651;
    pick.hidden = false;
    pick.addEventListener('click', function (ev) {
      const b = ev.target.closest('button');
      if (!b) return;
      pick.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      current = Number(b.dataset.people);
      total.textContent = current + ',000';
      service.textContent = b.dataset.name;
      flood(current);
    });

    flood(0);
    if (!('IntersectionObserver' in window)) { flood(current); return; }
    new IntersectionObserver(function (entries, observer) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      observer.disconnect();
      flood(current);
    }, { threshold: .4 }).observe(svg);
  }

  /* ----------------------- toggles and clipboard ----------------------- */

  function wireToggles() {
    document.addEventListener('click', function (ev) {
      const toggle = ev.target.closest('.js-toggle');
      if (toggle) {
        const panel = document.getElementById(toggle.getAttribute('aria-controls'));
        if (!panel) return;
        const open = toggle.getAttribute('aria-expanded') === 'true';
        panel.hidden = open;
        toggle.setAttribute('aria-expanded', String(!open));
        return;
      }

      const copy = ev.target.closest('.copy-btn');
      if (copy) {
        const code = copy.parentElement.querySelector('code');
        if (code) copyText(code.textContent, copy);
      }
    });
  }

  function copyText(text, button) {
    function done(ok) {
      button.textContent = ok ? 'Copied' : 'Press Ctrl+C';
      button.setAttribute('data-copied', String(ok));
      setTimeout(function () {
        button.textContent = 'Copy';
        button.removeAttribute('data-copied');
      }, 2000);
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); },
                                              function () { done(fallbackCopy(text)); });
    } else {
      done(fallbackCopy(text));
    }
  }

  // execCommand path for file:// and other non-secure contexts.
  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  /* --------------------------- scroll-spy nav --------------------------- */

  function wireNav() {
    const links = Array.prototype.slice.call(
      document.querySelectorAll('.site-nav a[href^="#"]'));
    if (!links.length) return;

    const sections = links
      .map(function (a) { return document.querySelector(a.getAttribute('href')); })
      .filter(Boolean);
    if (!sections.length) return;

    const list = links[0].closest('ul');

    // Fade the edge(s) of the nav that have links scrolled out of view.
    function updateFades() {
      const max = list.scrollWidth - list.clientWidth;
      list.classList.toggle('fade-left', list.scrollLeft > 2);
      list.classList.toggle('fade-right', list.scrollLeft < max - 2);
    }
    list.addEventListener('scroll', updateFades, { passive: true });
    window.addEventListener('resize', updateFades);
    updateFades();

    function setCurrent(id) {
      links.forEach(function (a) {
        if (a.getAttribute('href') === '#' + id) {
          a.setAttribute('aria-current', 'true');
          // Keep the active link visible when the nav overflows (phones).
          const left = a.offsetLeft - list.offsetLeft;
          if (left < list.scrollLeft || left + a.offsetWidth > list.scrollLeft + list.clientWidth) {
            list.scrollTo({ left: left - 16 });
          }
        } else {
          a.removeAttribute('aria-current');
        }
      });
    }

    if (!('IntersectionObserver' in window)) return;

    const visible = new Set();
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      });
      // Highlight the topmost section currently in the reading band.
      for (let i = 0; i < sections.length; i++) {
        if (visible.has(sections[i].id)) { setCurrent(sections[i].id); return; }
      }
    }, { rootMargin: '-20% 0px -70% 0px', threshold: 0 });

    sections.forEach(function (s) { observer.observe(s); });

    // The last section is too short to reach the reading band, so mark it
    // current once the page is scrolled to the bottom.
    window.addEventListener('scroll', function () {
      const doc = document.documentElement;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
        setCurrent(sections[sections.length - 1].id);
      }
    }, { passive: true });
  }

  /* ------------------------ staff-gauge water level ------------------------ */

  // The desktop nav is drawn as a river staff gauge; --read (0 to 1) is its level.
  function wireGauge() {
    const nav = document.getElementById('nav');
    const main = document.getElementById('main');
    if (!nav || !main) return;
    let queued = false;
    function update() {
      queued = false;
      const box = main.getBoundingClientRect();
      const span = box.height - window.innerHeight;
      const read = span > 0 ? Math.min(1, Math.max(0, -box.top / span)) : 1;
      nav.style.setProperty('--read', read.toFixed(3));
    }
    function queue() {
      if (!queued) { queued = true; requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();
  }

  /* ------------------------------ lab frame ------------------------------ */

  // Fit the embedded lab to its content so it never scrolls inside the page.
  function wireLabFrame() {
    const frame = document.querySelector('.demo-frame iframe');
    if (!frame || !('ResizeObserver' in window)) return;
    function watch() {
      const doc = frame.contentDocument;
      if (!doc || !doc.querySelector('main')) return;   // not loaded yet (lazy)
      new ResizeObserver(function () {
        frame.style.height = Math.ceil(doc.body.getBoundingClientRect().height) + 'px';
      }).observe(doc.body);
    }
    frame.addEventListener('load', watch);
    watch();
  }

  /* ------------------------------ reveal ------------------------------ */

  function wireReveal() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) {
      // CSS hides [data-reveal] under .js; with no observer, show everything now.
      document.querySelectorAll('[data-reveal]').forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    // threshold 0: any sliver on screen counts, so a tall block can't stay hidden.
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });

    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ------------------------- GitHub star counts ------------------------- */

  function loadStars() {
    const spans = document.querySelectorAll('.stars[data-repo]');
    if (!spans.length) return;

    fetch('https://api.github.com/users/murad-geoAi/repos?per_page=100')
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (repos) {
        if (!Array.isArray(repos)) return;
        const stars = {};
        repos.forEach(function (r) { stars[r.name] = r.stargazers_count; });
        spans.forEach(function (span) {
          const n = stars[span.getAttribute('data-repo')];
          if (n > 0) span.textContent = '★ ' + n;
        });
      })
      // Rate-limited or offline: the cards simply show no star count.
      .catch(function () { /* no-op */ });
  }

  /* ------------------------------- init ------------------------------- */

  function init() {
    renderNews();
    renderPublications();
    wireFilter();
    wireFinding();
    wireToggles();
    wireNav();
    wireGauge();
    wireLabFrame();
    wireReveal();
    loadStars();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
