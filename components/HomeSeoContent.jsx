
import Link from "next/link";

const services = [
  {
    title: "Vedic Astrology Consultation",
    description:
      "Explore planetary positions, zodiac signs, houses and traditional birth chart interpretations related to marriage, career, family and personal matters.",
    href: "/vedic-astrology",
  },
  {
    title: "Kundali Analysis",
    description:
      "Understand your birth chart through the traditional interpretation of planetary placements, houses, zodiac signs and their significance.",
    href: "/kundali",
  },
  {
    title: "Marriage Astrology and Compatibility",
    description:
      "Explore Kundali matching and traditional compatibility factors considered in Vedic astrology for marriage-related discussions.",
    href: "/marriage-astrology",
  },
  {
    title: "Numerology Consultation",
    description:
      "Explore the traditional significance of numbers associated with your name, birth date and other numerical patterns.",
    href: "/numerology",
  },
  {
    title: "Vastu Consultation",
    description:
      "Learn about traditional Vastu Shastra principles related to the arrangement and orientation of homes, offices and other spaces.",
    href: "/vastu",
  },
  {
    title: "Horoscope and Panchang",
    description:
      "Explore zodiac-based information, planetary movements, traditional calendar details and auspicious timings.",
    href: "/horoscope",
  },
];

const lifeAreas = [
  {
    title: "Marriage and Relationships",
    description:
      "Explore traditional Kundali matching, compatibility and relationship-related planetary interpretations.",
  },
  {
    title: "Career and Professional Life",
    description:
      "Discuss birth chart factors traditionally associated with career choices, professional development and opportunities.",
  },
  {
    title: "Business and Finance",
    description:
      "Understand traditional astrological interpretations related to business, opportunities and financial matters.",
  },
  {
    title: "Family and Personal Matters",
    description:
      "Discuss personal circumstances, family relationships and other important life questions.",
  },
  {
    title: "Kundali and Birth Chart",
    description:
      "Explore planetary placements, houses, zodiac signs and other elements of your birth chart.",
  },
  {
    title: "Numerology",
    description:
      "Understand the traditional significance of numbers associated with your name and date of birth.",
  },
];

const selectionFactors = [
  {
    title: "Check Experience and Background",
    description:
      "Review the astrologer's stated experience, learning background and areas of expertise wherever these details are available.",
  },
  {
    title: "Understand Their Specialisation",
    description:
      "Choose an astrologer whose specialisation in Kundali analysis, marriage astrology, career astrology or another discipline matches your questions.",
  },
  {
    title: "Consider Communication and Language",
    description:
      "Choose someone who communicates clearly and offers consultation in a language you understand.",
  },
  {
    title: "Review Customer Feedback",
    description:
      "Consider genuine customer ratings and reviews alongside the astrologer's experience and stated specialisations.",
  },
  {
    title: "Check Consultation Charges",
    description:
      "Review available consultation methods, rates and estimated charges before starting a session.",
  },
];

const bookingSteps = [
  {
    title: "Visit Dhwani Astro",
    description:
      "Explore the astrology services and consultation options available on the website.",
  },
  {
    title: "Create Your Account",
    description:
      "Register on the platform using the required information to access available services.",
  },
  {
    title: "Explore Astrologer Profiles",
    description:
      "Review astrologers' specialisations, experience, languages and availability.",
  },
  {
    title: "Select Your Consultation Method",
    description:
      "Choose between available chat and voice call consultation options.",
  },
  {
    title: "Complete the Payment",
    description:
      "Review the consultation charges and follow the platform's payment and wallet process.",
  },
  {
    title: "Start Your Consultation",
    description:
      "Connect with your selected astrologer and discuss your questions or birth chart details.",
  },
  {
    title: "Share Your Feedback",
    description:
      "Share genuine feedback about your consultation experience where this facility is available.",
  },
];

const faqs = [
  {
    question: "How can I find the best astrologer in India?",
    answer:
      "Review astrologers' experience, specialisations, communication skills, available languages and genuine customer feedback. Choose someone whose expertise matches the questions you want to discuss.",
  },
  {
    question: "Can I consult an astrologer online?",
    answer:
      "Yes. Dhwani Astro provides online consultation options, including chat and voice calls, allowing you to connect with available astrologers from different locations.",
  },
  {
    question: "What information is needed for Kundali analysis?",
    answer:
      "Traditional Kundali analysis generally requires your date of birth, time of birth and place of birth to prepare and interpret your birth chart.",
  },
  {
    question: "Can I talk to an astrologer through chat or voice calls?",
    answer:
      "Yes. You can explore available astrologers and select a chat or voice call consultation according to your communication preference and the platform's availability.",
  },
  {
    question: "Which astrology services can I explore?",
    answer:
      "You can explore Vedic astrology, Kundali analysis, marriage compatibility, numerology, Vastu consultation, horoscope and Panchang-related services.",
  },
  {
    question: "Can I consult an astrologer from another city?",
    answer:
      "Yes. Online consultations allow you to explore available astrologers without limiting your search to your immediate geographical location.",
  },
  {
    question: "How do I choose the right Jyotish for my questions?",
    answer:
      "Consider the Jyotish's experience, specialisation, communication style, language preferences, genuine feedback and consultation charges before making your selection.",
  },
];

export default function HomeSeoContent() {
  return (
    <main className="w-full bg-linear-to-r from-purple-200 via-violet-100 to-purple-200 text-gray-700">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

        {/* Introduction */}
        <section aria-labelledby="home-seo-heading" className="mb-12">
          <h1
            id="home-seo-heading"
            className="mb-4 text-xl font-semibold leading-tight text-gray-900 md:text-2xl"
          >
            Find the Best Astrologer in India for a Personalised Astrology
            Consultation
          </h1>

          <p className="seo-content">
            Life is full of questions, important decisions and moments when we
            look for clarity. Whether it is about marriage, relationships,
            career, business, finances or personal growth, understanding
            different perspectives can help us approach situations with
            greater confidence. Astrology has been an important part of Indian
            traditions for generations, offering insights through planetary
            positions, birth charts and traditional astrological principles.
          </p>

          <p className="seo-content">
            <strong>Dhwani Astro</strong> combines traditional astrology with
            modern technology to make astrological consultation more
            accessible. If you are searching for the{" "}
            <strong>best astrologer in India</strong>, an experienced Jyotish
            or a trusted astrologer for personal guidance, Dhwani Astro
            provides an online platform where you can explore astrologers and
            connect with them conveniently.
          </p>

          <p className="seo-content">
            Whether you want to understand your Kundali, discuss marriage
            compatibility, explore career-related questions or learn about
            planetary positions, you can choose an astrologer according to
            your requirements. With online consultation options, including
            chat and voice calls, you can connect from the comfort of your
            home without travelling to an astrology centre.
          </p>

          <p className="seo-content">
            Finding the right astrologer is about more than simply receiving
            predictions. It is about having a meaningful conversation,
            understanding traditional astrological interpretations and
            getting your questions addressed clearly.
          </p>
             <p className="seo-content">
         Explore Dhwani Astro and discover a convenient way to connect with astrologers online.

          </p>
        </section>

 
        <section className="mb-12">
          <h2 className="mb-4 text-xl font-semibold leading-tight text-gray-900 md:text-2xl">
            Why Choose Dhwani Astro to Connect with a Trusted Astrologer?
          </h2>

          <p className="seo-content">
            Choosing the right astrologer is an important decision,
            especially when discussing personal matters. A good consultation
            should give you enough opportunity to explain your concerns,
            understand the astrologer's perspective and ask questions without
            hesitation.
          </p>

          <p className="seo-content">
            Dhwani Astro aims to simplify this experience by providing a
            platform where users can explore available astrologers, review
            their profiles and select a suitable consultation method.
          </p>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Experienced Astrology Professionals",
                description:
                  "Explore astrologer profiles to understand their stated experience, specialisations and consultation preferences.",
              },
              {
                title: "Convenient Online Consultation",
                description:
                  "Connect with available astrologers from different parts of India without visiting a physical astrology centre.",
              },
              {
                title: "Chat and Voice Call Options",
                description:
                  "Choose written communication or a direct voice conversation according to your preference.",
              },
              {
                title: "Multiple Astrology Services",
                description:
                  "Explore Vedic astrology, numerology, Kundali analysis, marriage compatibility and Vastu.",
              },
              {
                title: "Easy Astrologer Discovery",
                description:
                  "Browse available profiles and compare specialisations, languages and consultation preferences.",
              },
            ].map((item) => (
              <article
                key={item.title}
                className="rounded-xl p-4 transition border border-gray-200 "
              >
                <h3 className="mb-2 font-semibold text-gray-900">
                  {item.title}
                </h3>
                <p className="text-sm leading-5">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Life areas */}
        <section className="mb-12">
          <h2 className="mb-4 text-xl font-bold text-gray-900 md:text-2xl">
            Connect with a Top Astrologer for Guidance on Important Life
            Matters
          </h2>

          <p className="mb-6 leading-8">
            When searching for a top astrologer, consider knowledge,
            experience, specialisation and communication skills rather than
            relying only on popularity. An astrologer should be able to
            explain traditional astrological concepts in a way you can
            understand and give you an opportunity to discuss your questions.
          </p>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {lifeAreas.map((item) => (
              <article
                key={item.title}
                className="rounded-xl border border-gray-200 p-5"
              >
                <h3 className="mb-2 font-semibold text-gray-900">
                  {item.title}
                </h3>
                <p className="text-sm leading-7">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Jyotish */}
        {/* <section className="mb-12">
          <h2 className="mb-5 text-xl font-bold text-gray-900 md:text-2xl">
            Looking for the Best Jyotish in India? Explore Vedic Astrology
          </h2>

          <p className="seo-content">
            Jyotish Shastra, commonly known as Vedic astrology, is an ancient
            Indian astrological tradition that studies planetary positions,
            zodiac signs, houses and their interpretations in relation to
            human life.
          </p>

          <p className="seo-content">
            A Jyotish consultation generally involves examining an
            individual's birth chart, also known as a Kundali. The chart is
            prepared using important birth details, including date, time and
            place of birth.
          </p>

          <div className="space-y-5">
            <article>
              <h3 className="mb-2 font-semibold text-gray-900">
                Kundali or Birth Chart Analysis
              </h3>
              <p className="seo-content">
                A Kundali represents planetary positions at the time of
                birth. A Jyotish may examine different houses, planetary
                placements, zodiac signs and their relationships to provide a
                traditional interpretation of the chart.
              </p>
            </article>

            <article>
              <h3 className="mb-2 font-semibold text-gray-900">
                Marriage and Kundali Matching
              </h3>
              <p className="seo-content">
                Kundali matching is a traditional practice followed by many
                Indian families when considering marriage compatibility. It
                generally involves comparing the birth charts of two
                individuals using established Vedic astrology principles.
              </p>
            </article>

            <article>
              <h3 className="mb-2 font-semibold text-gray-900">
                Planetary Positions and Their Interpretations
              </h3>
              <p className="seo-content">
                Planets play an important role in Vedic astrology. Their
                placements, relationships and movements are studied to
                interpret different aspects of a birth chart.
              </p>
            </article>

            <article>
              <h3 className="mb-2 font-semibold text-gray-900">
                Career and Business Astrology
              </h3>
              <p className="seo-content">
                People may explore Jyotish consultations when considering
                career changes, professional opportunities or business
                decisions. An astrologer may examine relevant birth chart
                factors and explain their traditional interpretations.
              </p>
            </article>
          </div>
        </section> */}

        {/* Online consultation */}
        {/* <section className="mb-12">
          <h2 className="mb-5 text-xl font-bold text-gray-900 md:text-2xl">
            Best Online Astrologer in India for Convenient Personal
            Consultation
          </h2>

          <p className="seo-content">
            Technology has changed how people access traditional services,
            and astrology is no exception. Today, you can connect with
            astrologers online without travelling long distances or
            arranging an in-person meeting.
          </p>

          <p className="seo-content">
            If you are looking for the best online astrologer in India,
            Dhwani Astro provides a platform where you can explore available
            astrologers and select a suitable consultation option. Online
            astrology consultation is convenient for people with busy
            schedules, those living away from their hometowns and anyone who
            prefers discussing personal questions from home.
          </p>

          <div className="space-y-5">
            <article>
              <h3 className="mb-2 font-semibold text-gray-900">
                Online Jyotish Consultation Through Chat
              </h3>
              <p className="seo-content">
                An online Jyotish consultation through chat is suitable for
                people who prefer written communication. You can explain your
                questions, share relevant birth details and communicate with
                an astrologer through messages. It also allows you to refer
                back to the written conversation where the platform makes
                that feature available.
              </p>
            </article>

            <article>
              <h3 className="mb-2 font-semibold text-gray-900">
                Talk to an Astrologer Online Through Voice Calls
              </h3>
              <p className="seo-content">
                Some questions are easier to explain through a direct
                conversation. With online talk consultation, you can speak
                with an astrologer, discuss your concerns and ask follow-up
                questions to understand traditional interpretations more
                clearly.
              </p>
            </article>

            <article>
              <h3 className="mb-2 font-semibold text-gray-900">
                Live Astrology Sessions
              </h3>
              <p className="seo-content">
                Explore available live sessions if you prefer an interactive
                way to engage with astrology services. Check the platform for
                session availability and details before joining.
              </p>
            </article>
          </div>

          {/* <div className="mt-6">
            <Link
              href="/astrologers"
              className="inline-flex rounded-lg bg-purple-700 px-6 py-3 font-semibold text-white hover:bg-purple-800"
            >
              Talk to an Astrologer Online
            </Link>
          </div> 
        </section> */}

        {/* Near me */}
        <section className="mb-12">
          <h2 className="mb-5 text-xl font-bold text-gray-900 md:text-2xl">
            Searching for the Best Astrologer Near Me? Connect Online from
            Anywhere
          </h2>

          <p className="seo-content">
            Many people search for the best astrologer near me when they want
            personal guidance about important matters. Traditionally,
            finding an astrologer meant visiting a local astrology centre or
            asking for recommendations from friends and family. However,
            online astrology platforms have made the process more convenient.
          </p>

          <p className="seo-content">
            With Dhwani Astro, you can explore astrologers online without
            limiting your search to your immediate geographical location.
            Whether you are in Delhi, Mumbai, Jaipur, Bengaluru, Hyderabad,
            Kolkata, Pune or another city in India, you can explore available
            astrologers and connect through online consultation options.
          </p>

          <h3 className="mb-4 font-semibold text-gray-900">
            Online Astrology Consultation Can Be Useful When:
          </h3>

          <ul className="list-disc space-y-2 pl-6 leading-7">
            <li>You have a busy professional schedule.</li>
            <li>You live in a location with limited access to astrology services.</li>
            <li>You prefer discussing personal matters from home.</li>
            <li>You want to explore astrologers from different parts of India.</li>
            <li>You prefer chat or voice communication over an in-person meeting.</li>
          </ul>
        </section>

        {/* Choosing astrologer */}
        {/* <section className="mb-12">
          <h2 className="mb-5 text-xl font-bold text-gray-900 md:text-2xl">
            How to Choose the Best Jyotish Near Me?
          </h2>

          <p className="seo-content">
            Finding the best Jyotish near you requires more than choosing the
            first available astrologer. It is important to understand the
            person's area of expertise and whether their consultation
            approach suits your requirements.
          </p>

          <div className="space-y-5">
            {selectionFactors.map((item) => (
              <article key={item.title}>
                <h3 className="mb-2 font-semibold text-gray-900">
                  {item.title}
                </h3>
                <p className="leading-7">{item.description}</p>
              </article>
            ))}
          </div>
        </section> */}

        {/* Services */}
        <section className="mb-14">
          <h2 className="mb-5 text-xl font-bold text-gray-900 md:text-2xl">
            What Astrology Services Can You Explore at Dhwani Astro?
          </h2>

          <p className="seo-content">
            Astrology includes several traditional disciplines, each
            focusing on different areas of interpretation. Depending on your
            interests and requirements, you can explore the following
            astrology services.
          </p>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.title}
                className="rounded-xl border border-gray-200 p-5 transition hover:border-purple-300 hover:shadow-md"
              >
                <h3 className="mb-3 font-semibold text-gray-900">
                  {service.title}
                </h3>
                <p className="mb-4 text-sm leading-7">
                  {service.description}
                </p>
                <Link
                  href={service.href}
                  className="font-medium text-purple-700 hover:underline"
                >
                  Explore {service.title}
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* Booking */}
        <section className="mb-14">
          <h2 className="mb-5 text-xl font-bold text-gray-900 md:text-2xl">
            How to Book an Online Astrology Consultation with Dhwani Astro
          </h2>

          <p className="seo-content">
            Getting started with an online astrology consultation should be
            simple. Follow these steps to connect with an astrologer through
            Dhwani Astro.
          </p>

          <ol className="space-y-5">
            {bookingSteps.map((step, index) => (
              <li
                key={step.title}
                className="flex gap-4"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-100 font-bold text-purple-700">
                  {index + 1}
                </span>
                <div>
                  <h3 className="mb-1 font-semibold text-gray-900">
                    {step.title}
                  </h3>
                  <p className="leading-5 text-[15px]">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Benefits */}
        {/* <section className="mb-14">
          <h2 className="mb-5 text-xl font-bold text-gray-900 md:text-2xl">
            Why Online Jyotish Consultation Is a Convenient Choice
          </h2>

          <p className="seo-content">
            The availability of online services has made it easier for people
            to access traditional astrology without geographical
            restrictions. An online consultation offers several practical
            advantages:
          </p>

          <ul className="list-disc text-[15px] space-y-3 pl-6 leading-7">
            <li>
              <strong>Flexible Access:</strong> Explore astrology services
              without travelling to a physical location.
            </li>
            <li>
              <strong>More Choice:</strong> Review different astrologer
              profiles and their areas of specialisation.
            </li>
            <li>
              <strong>Communication Options:</strong> Choose chat or voice
              consultations according to your preference.
            </li>
            <li>
              <strong>Convenience:</strong> Connect from your home or another
              comfortable location.
            </li>
            <li>
              <strong>Language Preferences:</strong> Explore astrologers who
              offer consultations in your preferred available language.
            </li>
            <li>
              <strong>Easy Discovery:</strong> Find astrology-related
              services through a single online platform.
            </li>
          </ul>
        </section> */}

     

       
        <section className="rounded-2xl bg-purple-50 px-6 py-10 text-center md:px-12">
          <h2 className="mb-4 text-xl font-bold text-gray-900 md:text-2xl">
            Begin Your Astrology Journey with Dhwani Astro
          </h2>

          <p className="mx-auto mb-4 max-w-3xl leading-6">
            Astrology continues to hold an important place in Indian culture
            and traditional practices. From Kundali analysis and marriage
            compatibility to career-related questions and numerology, people
            explore astrology for different reasons.
          </p>

          <p className="mx-auto mb-6 max-w-3xl leading-6">
            Dhwani Astro aims to make these traditional services accessible
            through an online consultation platform where you can explore
            astrologers and choose convenient ways to connect. Whether you
            are looking for a top astrologer, the best Jyotish in India, an
            experienced online astrologer or a trusted astrologer for
            personal questions, explore profiles and choose a consultation
            option that works for you.
          </p>

          <Link
            href="/astrologers"
            className="inline-flex rounded-full bg-purple-700 px-7 py-3 font-semibold text-white transition hover:bg-purple-800"
          >
            Connect with an Astrologer
          </Link>
        </section>

      </div>
    </main>
  );
}
