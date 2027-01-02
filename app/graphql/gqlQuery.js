import { gql } from "@apollo/client";

export const CREATE_APPLICATION = gql`
  mutation CreateAstrologerApplication($input: CreateApplicationInput!) {
    createAstrologerApplication(input: $input) {
      id
      name
      email
    }
  }
`;
export const CREATE_HEALING_ORDER = gql`
  mutation CreateHealingOrder($input: CreateHealingOrderInput!) {
    createHealingOrder(input: $input) {
      success
      orderId
      bookingId
      currency
      totalAmount
      amount
    }
  }
`;

export const GET_ASTROLOGER_BY_ID = gql`
  query GetAstrologerById($id: String!) {
    getAstrologerById(id: $id) {
      id
      name
      displayName
      profilePic
      about
      experience
      rating
      tags

      languages
      skills
      problems
      totalSessions
      isBusy
      isOnline
      isChatActive
      isCallActive
      isLiveActive

      activeOffer {
        id
        offerName
        price
        description
      }

      pricing {
        type
        price
        originalPrice
        offerPrice
        commissionPercent
        isActive
      }

      reviews {
        id
        rating
        comment
        reply
        userName
        createdAt
      }
    }
  }
`;
export const GET_GIFTS = gql`
  query GetGifts {
    getGifts {
      totalCount
      data {
        id
        name
        amount
        image
        status
      }
    }
  }
`;

export const GET_SERVICES = gql`
  query GetServices {
    getServices {
      id
      name
      slug
      image
      description
      longText
      price
      isActive

      category {
        id
        name
        slug
      }
    }
  }
`;

export const GET_SERVICE = gql`
  query GetService($slug: String!) {
    getService(slug: $slug) {
      id
      name
      slug

      image
      description
      longText
      details

      highlights

      benefits {
        title
        description
      }

      duration
      mode
      bestFor
      practitioner

      howItWorks

      faqs {
        question
        answer
      }

      testimonials {
        content
        clientName
      }

      seoTitle
      metaDescription
      primaryKeyword
      supportingKeywords

      price
      isActive

      category {
        id
        name
        slug
      }

      astrologerMappings {
        id
        price
        astrologer {
          id
          profilePic
          displayName
          skills
          languages
          rating
          experience
        }
      }
    }
  }
`;
export const GET_CATEGORIES = gql`
  query getCategories {
    getCategories {
      id
      name
      slug
      image
    }
  }
`;

export const GET_CATEGORY = gql`
  query GetCategory($slug: String!) {
    getCategory(slug: $slug) {
      id
      name
      slug

      services {
        id
        name
        slug
        image
        description
        price
      }
    }
  }
`;

export const CREATE_SERVICE_BOOKING = gql`
  mutation CreateServiceBooking($input: CreateServiceBookingInput!) {
    createServiceBooking(input: $input) {
      id
      amount
      paymentStatus
      bookingStatus
    }
  }
`;
export const CREATE_HEALING_ENQUIRY = gql`
  mutation CreateHealingEnquiry($input: CreateHealingEnquiryInput!) {
    createHealingEnquiry(input: $input) {
      id
      name
      phone
      tag
      createdAt
    }
  }
`;
export const GET_ASTROLOGERS_USER = gql`
  query GetAstrologerListForUser($searchInput: AstrologerSearchInput) {
    getAstrologerListForUser(searchInput: $searchInput) {
      totalCount
      currentPage
      totalPages

      data {
        id
        profilePic
        displayName
        name
        experience
        rating
        skills
        languages
        isBusy
        isOnline
        isChatActive
        isCallActive
        isLiveActive
        totalSessions
        tags
        rank
        activeOffer {
          id
          offerName
          price
          description
        }

        pricing {
          type
          price
          originalPrice
          offerPrice
          commissionPercent
          isActive
        }
      }
    }
  }
`;
export const GET_SIMILAR_ASTROLOGERS = gql`
  query GetSimilarAstrologers($astrologerId: ID!) {
    getSimilarAstrologers(astrologerId: $astrologerId) {
      id
      profilePic
      name
      experience
      rating
      skills
      languages

      isBusy
      isOnline
      isChatActive
      isCallActive
      isLiveActive

      activeOffer {
        id
        offerName
        price
        description
      }

      pricing {
        type
        price
        originalPrice
        offerPrice
        commissionPercent
        isActive
      }
    }
  }
`;
export const GET_ASTROLOGERS_GUEST = gql`
  query GetAstrologers($searchInput: AstrologerSearchInput) {
    getAstrologerListBySearch(searchInput: $searchInput) {
      data {
        id
        profilePic
        name
        displayName
        experience
        rating
        skills
        languages
        isBusy
        isOnline
        isChatActive
        isCallActive
        isLiveActive
        totalSessions
        tags
        rank
        activeOffer {
          id
          offerName
          price
          description
        }

        pricing {
          type
          price
          originalPrice
          offerPrice
          commissionPercent
          isActive
        }
      }

      totalPages
      currentPage
      totalCount
    }
  }
`;

export const UPDATE_BOOKING_ASTROLOGER = gql`
  mutation UpdateBookingAstrologer($bookingId: ID!, $astrologerId: ID!) {
    updateBookingAstrologer(
      bookingId: $bookingId
      astrologerId: $astrologerId
    ) {
      id
      astrologerId
    }
  }
`;

export const GET_BLOGS = gql`
  query GetBlogs {
    blogs {
      id
      title
      slug
      featuredImage
      createdAt
      categories {
        id
        name
        slug
      }
    }
  }
`;

export const GET_BLOG_BY_SLUG = gql`
  query GetBlogBySlug($slug: String!) {
    blogBySlug(slug: $slug) {
      id
      title
      slug
      content
      featuredImage
      createdAt

      categories {
        id
        name
        slug
      }
    }
  }
`;
export const GET_BLOG_CATEGORIES = gql`
  query GetBlogCategories {
    blogCategories {
      id
      name
      slug
    }
  }
`;

export const GET_UPCOMING_LIVES = gql`
  query GetUpcomingLives($page: Int, $limit: Int) {
    getUpcomingLives(page: $page, limit: $limit) {
      data {
        id
        title
        status
        channelName
        scheduledAt

        astrologer {
          id
          name
          displayName
          profilePic
          rating
        }
      }

      totalCount
      currentPage
      totalPages
    }
  }
`;
export const JOIN_LIVE_STREAM = gql`
  query JoinLive($channelName: String!) {
    joinLive(channelName: $channelName) {
      id
      astrologerId
      totalViews

      appId
      channelName
      uid
      rtcToken

      chatUserId
      chatToken
      chatRoomId
      chatAppKey
    }
  }
`;

// export const START_LIVE = gql`
//   mutation StartLive($title: String!) {
//     startLive(title: $title) {
//       token
//       uid
//       appId
//       channelName
//     }
//   }
// `;

export const GET_FAQS = gql`
  query GetFaqs {
    getFaqs {
      totalCount
      data {
        id
        question
        answer
      }
    }
  }
`;

export const GET_TESTIMONIALS = gql`
  query GetTestimonials {
    getTestimonials {
      totalCount
      data {
        id
        name
        image
        address
        rating
        content
        createdAt
      }
    }
  }
`;

export const GET_DISCLAIMER_PAGE = gql`
  query GetDisclaimerPage {
    getDisclaimerPage {
      id
      title
      content
      metaTitle
      metaDescription
      keywords
      status
    }
  }
`;
export const GET_PRIVACY_PAGE = gql`
  query GetPrivacyPage {
    getPrivacyPage {
      id
      title
      content
      metaTitle
      metaDescription
      keywords
      status
    }
  }
`;
export const GET_REFUND_POLICY_PAGE = gql`
  query GetRefundPolicyPage {
    getRefundPolicyPage {
      id
      title
      content
      metaTitle
      metaDescription
      keywords
      status
    }
  }
`;
export const GET_BANNERS = gql`
  query GetBanners($language: String) {
    getBanners(language: $language) {
      totalCount
      data {
        id
        imageUrl
        heading
        language
        bannerType
        bannerlink
      }
    }
  }
`;
export const GET_SESSION_REMEDY = gql`
  query GetSessionRemedy($sessionId: ID!) {
    getSessionRemedy(sessionId: $sessionId) {
      id
      remedyText
      createdAt
      astrologerName
    }
  }
`;
export const GET_COUPONS = gql`
  query GetCoupons {
    getCoupons {
      id
      code
      description
      type
      visibility
      couponCount
      applicable
      status
      percentage
      flatAmount
      maxDiscount
      minOrderAmount
      redeemLimit
      usedCount
      startDate
      endDate
    }
  }
`;
export const GET_SERVICE_BOOKING = gql`
  query GetServiceBooking($bookingId: ID!) {
    getServiceBooking(bookingId: $bookingId) {
      id
      amount
      bookingStatus
      paymentStatus

      service {
        id
        name
      }

      astrologer {
        id
        displayName
        profilePic
      }
    }
  }
`;

export const GET_USER_DASHBOARD = gql`
  query GetUserDashboard {
    getUserDashboard {
      id
      name
      mobile
      countryCode
      gender
      birthDate
      birthTime
      occupation
      createdAt
      birthPlace
      profileImage

      wallet {
        balanceCoins
        lockedCoins
      }

      stats {
        walletBalance
        totalRecharge
        totalRechargeCount
        totalCalls
        totalChats
        totalReviews
        totalFollowing
        totalBookings
        lastRechargeAmount
        lastRechargeDate
      }
    }
  }
`;
export const GET_FOLLOWED_ASTROLOGERS = gql`
  query GetFollowedAstrologers($page: Int, $limit: Int) {
    getFollowedAstrologers(page: $page, limit: $limit) {
      astrologers {
        id
        displayName
        profilePic
        rating
        skills
        createdAt
      }
      total
      page
      limit
      totalPages
    }
  }
`;
export const UPDATE_USER_PROFILE = gql`
  mutation UpdateUserProfile($input: UpdateUserInput!) {
    updateUserProfile(input: $input) {
      id
      name
      gender
      birthDate
      birthTime
      occupation
      birthPlace
      profileImage
    }
  }
`;
export const GET_ACTIVE_SKILLS = gql`
  query GetActiveSkills {
    getActiveSkills {
      id
      name
    }
  }
`;

export const GET_ACTIVE_PROBLEMS = gql`
  query GetActiveProblems {
    getActiveProblems {
      id
      name
    }
  }
`;
export const GET_ASTROLOGER_CATEGORIES = gql`
  query GetAstrologerCategories {
    getAstrologerCategories {
      id
      name
      type
    }
  }
`;
export const GET_SERVICES_BANK_PAYMENT_LOGS = gql`
  query GetServicesBankPaymentLogs(
    $page: Int
    $limit: Int
    $serviceType: String
    $startDate: String
    $endDate: String
  ) {
    getServicesBankPaymentLogs(
      page: $page
      limit: $limit
      serviceType: $serviceType
      startDate: $startDate
      endDate: $endDate
    ) {
      success
      message
      data {
        id
        userId
        serviceType
        serviceId
        bookingId
        invoiceNo
        taxableAmount
        totalTax
        createdAt
        amount
        serviceName
      }
      pagination {
        totalRecords
        totalPages
        currentPage
        limit
      }
    }
  }
`;
export const GET_PAYMENT_INVOICE = gql`
  query GetPaymentInvoice($transactionId: ID!) {
    getPaymentInvoice(transactionId: $transactionId) {
      id
      invoiceNo

      transactionId
      razorpayOrderId
      razorpayPaymentId

      amount
      discount
      taxableAmount

      sgst
      cgst
      igst

      sgstRate
      cgstRate
      igstRate
      gstRate

      totalTax
      totalAmount
      amountReceived
      amountInWords

      userName
      city
      state
      pincode
      country

      placeOfSupply

      supplierGSTIN
      supplierAddress
      website
      email

      recipientGSTIN

      transactionHistoryUrl

      hsnSac
      reverseCharge
      panNumber

      createdAt
    }
  }
`;

export const GET_SERVICES_INVOICE = gql`
  query GetServicesInvoice($transactionId: ID!) {
    getServicesInvoice(transactionId: $transactionId) {
      id
      invoiceNo

      transactionId
      razorpayOrderId
      razorpayPaymentId

      amount
      discount
      taxableAmount

      sgst
      cgst
      igst

      sgstRate
      cgstRate
      igstRate
      gstRate

      totalTax
      totalAmount
      amountReceived
      amountInWords

      userName
      city
      state
      pincode
      country

      placeOfSupply

      supplierGSTIN
      supplierAddress
      website
      email

      recipientGSTIN

      transactionHistoryUrl

      hsnSac
      reverseCharge
      panNumber

      serviceType
      serviceId
      serviceName

      createdAt
    }
  }
`;
export const GET_RECHARGE_INVOICE = gql`
  query GetRechargeInvoice($transactionId: ID!) {
    getRechargeInvoice(transactionId: $transactionId) {
      id
      invoiceNo
      transactionId

      paymentOrderId
      razorpayOrderId
      razorpayPaymentId

      rechargePackId
      rechargePackName
      rechargePackDescription
      coins

      amount
      taxableAmount
      discount

      gstRate
      sgstRate
      cgstRate
      igstRate

      sgst
      cgst
      igst
      totalTax
      totalAmount

      pgChargeRate
      pgCharge
      pgIgst
      pgTotal
      amountReceived
      amountInWords

      userName
      city
      state
      country
      placeOfSupply
      pincode
      recipientGSTIN

      supplierGSTIN
      supplierAddress
      website
      email
      hsnSac
      reverseCharge
      panNumber
      transactionHistoryUrl

      provider
      status
      platform
      createdAt
    }
  }
`;
export const GET_RECHARGE_PAYMENT_LOGS = gql`
  query GetRechargePaymentLogs(
    $page: Int!
    $limit: Int!
    $startDate: String
    $endDate: String
  ) {
    getRechargePaymentLogs(
      page: $page
      limit: $limit
      startDate: $startDate
      endDate: $endDate
    ) {
      success
      message
      data {
        id
        rechargePackName
        amount
        coins
        status
        invoiceNo
        createdAt
      }
      pagination {
        totalRecords
        totalPages
        currentPage
        limit
      }
    }
  }
`;

export const GET_LIVE_GIFTS = gql`
  query GetLiveGifts {
    getLiveGifts {
      id
      name
      icon
      price
    }
  }
`;

export const SEND_LIVE_GIFT = gql`
  mutation SendLiveGift($streamId: ID!, $giftId: ID!, $quantity: Int!) {
    sendLiveGift(streamId: $streamId, giftId: $giftId, quantity: $quantity) {
      success
      message
      giftId
      giftName
      icon
      quantity
      totalCoins
      astrologerCoins
      commissionCoins
      userBalance
      astrologerBalance
      transactionId
    }
  }
`;
export const LEAVE_LIVE_STREAM = gql`
  mutation LeaveLiveStream($channelName: String!) {
    leaveLive(channelName: $channelName) {
      success
      message
      channelName
    }
  }
`;

// =======================================================
// FOLLOW / UNFOLLOW ASTROLOGER
// =======================================================

export const IS_FOLLOWING = gql`
  query IsFollowing($astrologerId: ID!) {
    isFollowing(astrologerId: $astrologerId) {
      isFollowing
    }
  }
`;

export const GET_ASTROLOGER_FOLLOWERS_COUNT = gql`
  query GetAstrologerFollowersCount($astrologerId: ID!) {
    getAstrologerFollowersCount(astrologerId: $astrologerId) {
      totalFollowers
    }
  }
`;

export const FOLLOW_ASTROLOGER = gql`
  mutation FollowAstrologer($astrologerId: ID!) {
    followAstrologer(astrologerId: $astrologerId) {
      success
      message
    }
  }
`;

export const UNFOLLOW_ASTROLOGER = gql`
  mutation UnfollowAstrologer($astrologerId: ID!) {
    unfollowAstrologer(astrologerId: $astrologerId) {
      success
      message
    }
  }
`;

export const GET_LIVE_STATUS = gql`
  query GetLiveStatus($chatRoomId: String!) {
    getLiveStatus(chatRoomId: $chatRoomId) {
      success
      message
      data {
        id
        astrologerId
        title
        channelName
        chatRoomId
        status
        startedAt
        endedAt
        totalViews
      }
    }
  }
`;
export const CREATE_LIVE_INTERACTION_REQUEST = gql`
  mutation CreateLiveInteractionRequest(
    $liveStreamId: ID!
    $interactionType: LiveInteractionType!
  ) {
    createLiveInteractionRequest(
      liveStreamId: $liveStreamId
      interactionType: $interactionType
    ) {
      id
      liveStreamId
      userId
      astrologerId
      agoraUid
      interactionType
      status
      requestedAt
      acceptedAt
      endedAt
    }
  }
`;

export const GET_MY_LIVE_INTERACTION = gql`
  query GetMyLiveInteraction($liveStreamId: ID!) {
    getMyLiveInteraction(liveStreamId: $liveStreamId) {
      request {
        id
        liveStreamId
        userId
        astrologerId
        agoraUid
        interactionType
        status
        requestedAt
        acceptedAt
        endedAt
      }
      appId
      channelName
      uid
      rtcToken
    }
  }
`;

export const END_LIVE_INTERACTION = gql`
  mutation EndLiveInteraction($requestId: ID!) {
    endLiveInteraction(requestId: $requestId) {
      id
      status
      interactionType
      startedAt
      endedAt
      durationSeconds
      billableMinutes
      chargedCoins
    }
  }
`;

export const GET_LIVE_INTERACTION_PRICING = gql`
  query GetLiveInteractionPricing($astrologerId: ID!) {
    getLiveInteractionPricing(astrologerId: $astrologerId) {
      audioPrice
      videoPrice
      walletBalance
      audioAvailable
      videoAvailable
    }
  }
`;

export const START_LIVE_INTERACTION = gql`
  mutation StartLiveInteraction($requestId: ID!) {
    startLiveInteraction(requestId: $requestId) {
      id
      status
      startedAt
    }
  }
`;
export const GET_MY_LIVE_INTERACTION_HISTORY = gql`
  query GetMyLiveInteractionHistory(
    $searchInput: MyLiveInteractionHistorySearchInput
  ) {
    getMyLiveInteractionHistory(searchInput: $searchInput) {
      data {
        sessionId
        liveStreamId
        astrologerId
        astrologerName
        interactionType
        status
        ratePerMin
        chargedCoins
        durationSeconds
        billableMinutes
        requestedAt
        acceptedAt
        startedAt
        endedAt
        createdAt
      }

      totalCount
      currentPage
      totalPages
      totalCoinsDeducted
      totalAudioCalls
      totalVideoCalls
    }
  }
`;

export const GET_ASTROLOGER_PROFILE = gql`
  query GetAstrologerProfile($id: ID!) {
    getAstrologerProfile(id: $id) {
      id
      name
      displayName
      profilePic
      about
      experience
      rating
      languages
      skills
      problems

      isBusy
      isOnline
      isChatActive
      isCallActive
      isLiveActive

      totalSessions

      activeOffer {
        id
        offerName
        price
        description
      }

      pricing {
        id
        type
        price
        originalPrice
        offerPrice
        commissionPercent
        appliedOffer
        isActive
      }

      reviews {
        id
        rating
        comment
        createdAt
      }
    }
  }
`;

export const GET_KUNDALI_BOOKING = gql`
 query GetKundaliBooking($bookingId: ID!) {
    getKundaliBooking(bookingId: $bookingId) {
      id
      userId
      kundaliProductId
      name
      gender
      dob
      tob
      pob
      latitude
      longitude
      timezone
      language
      productName
      productCode
      reportYear
      amount
      paymentStatus
      reportStatus
      canDownload
      createdAt
      updatedAt
    }
  }
`;

export const VERIFY_KUNDALI_REPORT_COUPON = gql`
  mutation VerifyKundaliReportCoupon(
    $input: VerifyKundaliReportCouponInput!
  ) {
    verifyKundaliReportCoupon(input: $input) {
      success
      message
      coupon {
        id
        code
        type
        percentage
        flatAmount
        maxDiscount
        minOrderAmount
      }
      originalAmount
      discount
      discountedPrice
      gstAmount
      cashback
      payableAmount
    }
  }
`;

export const GET_KUNDALI_REPORT_PAYMENT_LOGS = gql`
  query GetKudaliReportPaymentLogs(
    $page: Int
    $limit: Int
    $productCode: String
    $status: PaymentOrderStatus
    $startDate: String
    $endDate: String
  ) {
    getKudaliReportPaymentLogs(
      page: $page
      limit: $limit
      productCode: $productCode
      status: $status
      startDate: $startDate
      endDate: $endDate
    ) {
      success
      message
      data {
        id
        userId
        bookingId
        kundaliProductId
        productName
        productCode
        productImage
        category
        name
        gender
        dob
        tob
        pob
        reportYear
        language
        razorpayOrderId
        razorpayPaymentId
        amount
        totalAmount
        payableAmount
        couponId
        discount
        cashback
        currency
        status
        paymentStatus
        failureReason
        reportStatus
        canDownload
        generatedAt
        downloadCount
        lastDownloadedAt
        paidAt
        createdAt
        updatedAt
      }
      pagination {
        totalRecords
        totalPages
        currentPage
        limit
      }
    }
  }
`;



export const GET_KUNDALI_REPORT_INVOICE = gql`
query GetKundaliReportInvoice($transactionId: ID!) {
  getKundaliReportInvoice(transactionId: $transactionId) {
    id
    invoiceNo
    transactionId
    paymentOrderId
    bookingId
    userId

    razorpayOrderId
    razorpayPaymentId

    kundaliProductId
    productName
    productCode
    productImage
    category
    reportYear
    language
    reportStatus

    serviceType
    serviceId
    serviceName

    originalAmount
    amount
    discount
    cashback
    taxableAmount

    sgst
    cgst
    igst

    sgstRate
    cgstRate
    igstRate
    gstRate

    totalTax
    totalAmount
    amountReceived
    amountInWords

    currency
    paymentStatus

    userName
    mobile
    city
    state
    pincode
    country
    placeOfSupply
    platform

    supplierGSTIN
    supplierAddress
    supplierState
    website
    email
    recipientGSTIN
    transactionHistoryUrl
    hsnSac
    reverseCharge
    panNumber
    taxDetailsVerified

    paidAt
    createdAt
    updatedAt
  }
}`;

export const GET_SUBSCRIPTION_PLANS = gql`
  query GetSubscriptionPlans {
    getSubscriptionPlans(
      filter: {
        page: 1
        limit: 10
      }
    ) {
      success
      message
      data {
        id
        name
        code
        description
        price
        currency
        validityDays
        unlimitedSessions
        sessionsPerPeriod
        quotaPeriod
        maxMinutesPerSession
        allowedServices
        badge
        sortOrder
        isPopular
        isActive
        details {
          id
          title
          description
          sortOrder
          isActive
        }
        createdAt
        updatedAt
      }
      totalCount
      currentPage
      totalPages
    }
  }
`;
export const GET_SUBSCRIPTION_PLAN_ASTROLOGERS = gql`
  query GetSubscriptionPlanAstrologers {
    getSubscriptionPlanAstrologers {
      id
      price

      plan {
        id
        name
        code
        price
        currency
        validityDays
      }

      astrologer {
        id
        name
        displayName
        profilePic
        experience
        rating
        languages
        skills
        problems
        
        isOnline
        isChatActive
        isCallActive
        isEligibleChat
        isEligibleCall
      }
    }
  }
`;