export type ModuleId =
  | 'home'
  | 'faq'
  | 'ipay'
  | 'game'
  | 'deposit'
  | 'loan'
  | 'products'
  | 'branches';

export interface FeatureTile {
  id: Exclude<ModuleId, 'home'>;
  index: string;
  title: string;
  shortTitle: string;
  description: string;
  ctaLabel: string;
  featured?: boolean;
  badgeText?: string;
}

export interface FaqStep {
  stepNumber: number;
  title: string;
  description: string;
  imageUrl?: string;
}

export interface FaqTopic {
  id: string;
  title: string;
  summary: string;
  youtubeUrl: string;
  youtubeLabel: string;
  steps: FaqStep[];
}

export interface ProductItem {
  id: string;
  categoryId: string;
  categoryLabel: string;
  title: string;
  description: string;
  imageUrl: string;
}

export interface ProductCategory {
  id: string;
  label: string;
}

export interface BranchItem {
  id: string;
  stt: number;
  branchName: string;
  name: string;
  address: string;
  imageUrl: string;
  mapsUrl: string;
  isHeadquarters?: boolean;
}

export interface DepositTermOption {
  months: number;
  label: string;
  suggestedRate: number;
}

export interface LoanCycleOption {
  id: 'monthly' | 'quarterly' | 'semiannual' | 'annual';
  label: string;
  monthsPerPeriod: number;
  divisor: number;
}

export interface ContentData {
  brand: {
    name: string;
    branchLabel: string;
    logoUrl: string;
    advisorName: string;
    advisorRole: string;
    advisorPhoneDisplay: string;
    advisorPhoneRaw: string;
    callCenterDisplay: string;
    callCenterRaw: string;
    tradingHours: {
      weekdays: string;
      weekend: string;
    };
  };
  home: {
    heroTitle: string;
    heroSubtitle: string;
    sectionTitle: string;
    features: FeatureTile[];
  };
  faq: {
    title: string;
    promptQuestion: string;
    backToListLabel: string;
    backToMenuLabel: string;
    endChatLabel: string;
    endChatMessage: string;
    feedbackQuestion: string;
    feedbackOkLabel: string;
    feedbackNotOkLabel: string;
    feedbackNotOkMessage: string;
    topics: FaqTopic[];
  };
  ipay: {
    title: string;
    subtitle: string;
    iosUrl: string;
    androidUrl: string;
    iosLabel: string;
    androidLabel: string;
    copyLinkLabel: string;
    copiedLabel: string;
    highlights: { title: string; detail: string }[];
  };
  game: {
    title: string;
    subtitle: string;
    winScore: number;
    voucherText: string;
    brandName: string;
    startButton: string;
    controlHint: string;
    loseTitle: string;
    loseSubtitle: string;
    retryButton: string;
    homeButton: string;
    winTitle: string;
    winInstruction: string;
    copyCodeButton: string;
    copiedCodeButton: string;
    latestVoucherLabel: string;
    highScoreLabel: string;
    encouragements: {
      under5: string;
      from5to9: string;
      from10to14: string;
      from15to19: string;
      at20: string;
    };
  };
  deposit: {
    title: string;
    subtitle: string;
    leftHeader: string;
    rightHeader: string;
    amountLabel: string;
    termLabel: string;
    termPlaceholder: string;
    rateLabel: string;
    interestResultLabel: string;
    totalResultLabel: string;
    minDepositAmount: number;
    maxRate: number;
    errors: {
      invalidAmount: string;
      belowMinimum: string;
      missingTerm: string;
      invalidRate: string;
      exceedMaxRate: string;
    };
    quickAmounts: number[];
    terms: DepositTermOption[];
    tutorialTitle: string;
    tutorialLabel: string;
    tutorialUrl: string;
  };
  loan: {
    title: string;
    subtitle: string;
    amountLabel: string;
    durationLabel: string;
    rateLabel: string;
    cycleLabel: string;
    disbursementDateLabel: string;
    repaymentDayLabel: string;
    roundingLabel: string;
    viewDetailLabel: string;
    modalTitle: string;
    cycles: LoanCycleOption[];
    roundingOptions: {
      id: 'unit' | 'thousand';
      label: string;
    }[];
    principles: string[];
  };
  products: {
    title: string;
    subtitle: string;
    interestedButton: string;
    modalTitle: string;
    modalBody: string;
    modalAdvisorLine: string;
    emptyCategoryMessage: string;
    categories: ProductCategory[];
    items: ProductItem[];
  };
  branches: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    mapsButtonLabel: string;
    hotlineLabel: string;
    hoursLabel: string;
    locations: BranchItem[];
  };
}
