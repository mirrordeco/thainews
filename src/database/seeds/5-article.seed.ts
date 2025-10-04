import { DataSource } from 'typeorm';
import { Article } from '../../modules/article/domain/article.entity';
import { ArticleStatus } from '../../modules/article/domain/article-status.enum';
import { User } from '../../modules/user/domain/user.entity';
import { Category } from '../../modules/category/domain/category.entity';
import { Tag } from '../../modules/tag/domain/tag.entity';

/**
 * Generate URL-friendly slug from title
 */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Get random elements from an array
 */
function getRandomElements<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

/**
 * Seed articles with various content
 * Creates sample articles with different statuses, categories, and tags
 *
 * @param dataSource - TypeORM DataSource
 */
export async function seedArticles(dataSource: DataSource): Promise<void> {
  const articleRepository = dataSource.getRepository(Article);
  const userRepository = dataSource.getRepository(User);
  const categoryRepository = dataSource.getRepository(Category);
  const tagRepository = dataSource.getRepository(Tag);

  console.log('Seeding articles...');

  // Get users, categories, and tags for relationships
  const users = await userRepository.find({ where: { roleId: 2 } }); // Get editors
  const categories = await categoryRepository.find();
  const allTags = await tagRepository.find();

  if (users.length === 0 || categories.length === 0) {
    console.log('  ! Warning: No users or categories found. Skipping articles.');
    return;
  }

  // Define sample articles
  const articlesData = [
    {
      title: 'Thailand Economy Shows Strong Recovery in Q4 2025',
      content: `Thailand's economy demonstrated robust growth in the fourth quarter of 2025, with GDP expanding by 4.2% year-over-year, surpassing analysts' expectations of 3.8%. The strong performance was driven by increased tourism revenue, manufacturing exports, and domestic consumption.

The tourism sector, in particular, has shown remarkable resilience, with international arrivals reaching 85% of pre-pandemic levels. Major tourist destinations including Bangkok, Phuket, and Chiang Mai reported near-full capacity bookings during the holiday season.

Manufacturing exports, especially electronics and automotive parts, contributed significantly to the economic expansion. The government's investment in infrastructure and digital transformation initiatives has also supported business confidence and private sector investment.

Looking ahead to 2026, economists forecast continued growth momentum, albeit at a more moderate pace. The Bank of Thailand maintains its accommodative monetary policy stance to support the recovery while monitoring inflation pressures.`,
      excerpt:
        "Thailand's Q4 2025 GDP growth exceeds expectations at 4.2%, driven by tourism and exports.",
      status: ArticleStatus.PUBLISHED,
      viewCount: 1245,
      categorySlug: 'business',
      tags: ['Breaking News', 'Economy', 'Thailand'],
    },
    {
      title: 'New AI Technology Revolutionizes Healthcare Diagnostics',
      content: `A breakthrough artificial intelligence system developed by researchers at leading Thai universities is transforming medical diagnostics, achieving 95% accuracy in early disease detection. The AI-powered platform analyzes medical imaging data to identify potential health issues before symptoms appear.

The technology utilizes advanced machine learning algorithms trained on millions of medical scans and patient records. It can detect early signs of various conditions including cancer, cardiovascular diseases, and neurological disorders with unprecedented precision.

Several major hospitals in Bangkok have already implemented the system in their diagnostic workflows, reporting significant improvements in early detection rates and patient outcomes. The technology has proven particularly effective in identifying lung cancer at early stages when treatment is most effective.

Dr. Somchai Thongchai, lead researcher on the project, emphasizes that the AI system is designed to assist, not replace, medical professionals. "Our goal is to provide doctors with powerful tools that enhance their diagnostic capabilities and ultimately save more lives," he explained.

The Ministry of Public Health is evaluating the technology for broader deployment across the national healthcare system, potentially making advanced diagnostic capabilities accessible to rural communities previously lacking such resources.`,
      excerpt:
        'Thai researchers develop AI system with 95% accuracy in early disease detection.',
      status: ArticleStatus.PUBLISHED,
      viewCount: 892,
      categorySlug: 'technology',
      tags: ['Innovation', 'Science', 'AI', 'Healthcare'],
    },
    {
      title: 'Bangkok Unveils Ambitious Smart City Initiative for 2026',
      content: `Bangkok Metropolitan Administration has announced a comprehensive smart city initiative set to launch in 2026, incorporating IoT sensors, AI-powered traffic management, and sustainable urban planning solutions. The 50-billion-baht project aims to transform the capital into one of Asia's leading smart cities.

Key components of the initiative include intelligent transportation systems to reduce traffic congestion, smart energy grids for efficient power distribution, and advanced waste management systems utilizing AI and robotics. The project will also deploy thousands of IoT sensors throughout the city to monitor air quality, noise levels, and infrastructure conditions in real-time.

Governor Chadchart Sittipunt emphasized the project's focus on improving quality of life for Bangkok's 10 million residents while enhancing environmental sustainability. "This initiative represents our commitment to building a city that is not only technologically advanced but also livable, sustainable, and inclusive," he stated during the announcement ceremony.

The smart city infrastructure will integrate with existing public transportation systems including the BTS Skytrain, MRT subway, and public buses, enabling seamless multi-modal journey planning through a unified mobile application. Citizens will benefit from real-time updates on traffic conditions, public transport schedules, and alternative routes.`,
      excerpt:
        'Bangkok announces 50-billion-baht smart city project launching in 2026.',
      status: ArticleStatus.PUBLISHED,
      viewCount: 1567,
      categorySlug: 'technology',
      tags: ['Bangkok', 'Innovation', 'Smart City'],
    },
    {
      title: 'Thai National Football Team Qualifies for World Cup 2026',
      content: `The Thai national football team has secured their historic first-ever qualification for the FIFA World Cup 2026, following a dramatic 2-1 victory over Australia in the final qualifying match. The achievement marks a watershed moment for Thai football and fulfills decades of dreams for millions of fans across the nation.

Captain Chanathip Songkrasin scored the decisive goal in the 88th minute, sending Thai supporters into jubilant celebrations. The qualification represents the culmination of years of strategic investment in youth development, coaching infrastructure, and professional league standards.

Head coach Mano Polking praised the team's determination and tactical discipline throughout the qualifying campaign. "This team has shown incredible character and resilience. They believed in themselves and in our game plan, and tonight they made history," Polking said in the post-match press conference.

The qualification is expected to generate significant economic benefits through increased tourism, merchandise sales, and sports-related investments. The Football Association of Thailand has already begun preparations for the team's World Cup debut, including training camps and friendly matches against top-ranked international sides.`,
      excerpt:
        'Thailand makes history by qualifying for FIFA World Cup 2026 after dramatic win.',
      status: ArticleStatus.PUBLISHED,
      viewCount: 3421,
      categorySlug: 'sports',
      tags: ['Breaking News', 'Football', 'Thailand', 'World Cup'],
    },
    {
      title: 'Sustainable Tourism: Thailand Launches Green Travel Program',
      content: `Thailand's Ministry of Tourism and Sports has officially launched the "Green Thailand" initiative, a comprehensive sustainable tourism program designed to balance economic growth with environmental conservation. The program sets ambitious targets for reducing carbon emissions and promoting eco-friendly tourism practices across the country.

Under the new framework, tourist destinations will be evaluated and certified based on their environmental sustainability practices, including waste management, energy efficiency, and conservation efforts. Hotels, resorts, and tour operators meeting strict sustainability criteria will receive official Green Thailand certification, making it easier for environmentally conscious travelers to make informed choices.

The initiative includes substantial investments in renewable energy infrastructure at major tourist sites, the introduction of electric vehicle fleets for tourist transportation, and the development of eco-tourism trails that minimize environmental impact while showcasing Thailand's natural beauty.

Minister Phiphat Ratchakitprakarn highlighted the program's dual objectives: "We are committed to preserving Thailand's natural treasures for future generations while maintaining our position as a world-leading tourist destination. Sustainable tourism is not just an environmental imperative; it's also sound economic policy."

Early adopters of the program include several luxury resorts in Phuket and Koh Samui, which have implemented comprehensive sustainability measures including solar power systems, water recycling facilities, and zero-waste dining programs.`,
      excerpt:
        'Thailand launches Green Thailand initiative to promote sustainable tourism practices.',
      status: ArticleStatus.PUBLISHED,
      viewCount: 678,
      categorySlug: 'travel',
      tags: ['Sustainability', 'Tourism', 'Environment', 'Thailand'],
    },
    {
      title: 'Electric Vehicle Revolution: Thai Auto Industry Goes Green',
      content: `Thailand's automotive industry is undergoing a historic transformation as major manufacturers commit to electric vehicle production, positioning the country to become Southeast Asia's EV manufacturing hub. The government's aggressive EV promotion policies have attracted billions in foreign investment.

Leading automakers including Toyota, Honda, and BYD have announced plans to establish or expand EV production facilities in Thailand. The investments, totaling over 150 billion baht, are expected to create tens of thousands of jobs and significantly boost exports over the coming decade.

The government's comprehensive EV ecosystem development plan includes substantial subsidies for EV purchases, tax incentives for manufacturers, and ambitious targets for charging infrastructure deployment. By 2030, Thailand aims to produce 725,000 electric vehicles annually, representing 30% of total automotive production.

Industry analysts highlight Thailand's strategic advantages including its established automotive supply chain, skilled workforce, and favorable geographic location for exports to regional markets. The country's strong manufacturing base in conventional vehicles provides a solid foundation for transitioning to electric mobility.`,
      excerpt:
        'Major automakers invest 150 billion baht in Thai EV production facilities.',
      status: ArticleStatus.PUBLISHED,
      viewCount: 1123,
      categorySlug: 'business',
      tags: ['Innovation', 'Thailand', 'Electric Vehicles', 'Manufacturing'],
    },
    {
      title: 'Thai Startup Scene Booms with Record Venture Capital Funding',
      content: `Thailand's startup ecosystem reached a significant milestone in 2025 with venture capital investments exceeding $2 billion, marking a 45% increase from the previous year. The surge reflects growing confidence in Thai entrepreneurial talent and the country's potential as a regional innovation hub.

Fintech and healthtech startups led the funding rounds, attracting major investments from both domestic and international venture capital firms. Notable deals included a $150 million Series C round for digital payment platform ThaiPay and $80 million Series B funding for telemedicine startup HealthConnect.

The government's startup support initiatives, including streamlined business registration processes, tax incentives, and innovation grants, have created a more favorable environment for entrepreneurship. Bangkok has emerged as one of Southeast Asia's most attractive startup ecosystems, competing with Singapore and Jakarta for regional talent and investment.

Dr. Narit Therdsteerasukdi, Director of the National Innovation Agency, attributes the boom to several factors including increased digital adoption accelerated by the pandemic, growing local talent pool, and improved access to capital. "We're seeing world-class startups emerge from Thailand, solving real problems with innovative solutions," he noted.`,
      excerpt:
        'Thai startups secure record $2 billion in VC funding during 2025.',
      status: ArticleStatus.PUBLISHED,
      viewCount: 845,
      categorySlug: 'startups',
      tags: ['Startups', 'Innovation', 'Thailand', 'Investment'],
    },
    {
      title: 'Future of Work: Remote Employment Trends in Thailand',
      content: `The post-pandemic workplace landscape in Thailand continues to evolve, with hybrid and remote work models becoming permanent fixtures for many organizations. A recent survey indicates that 68% of Thai companies now offer flexible work arrangements, fundamentally reshaping traditional office culture.

Technology companies and startups have embraced remote work most enthusiastically, with some eliminating physical offices entirely in favor of fully distributed teams. Traditional industries including banking and manufacturing are also experimenting with hybrid models, allowing employees to work from home several days per week.

The shift has prompted infrastructure developments including the proliferation of co-working spaces in secondary cities and resort destinations. Chiang Mai and Phuket have experienced influxes of remote workers seeking better quality of life while maintaining career opportunities previously available only in Bangkok.

However, challenges remain including concerns about team collaboration, company culture maintenance, and equitable treatment of remote versus office-based employees. Human resources experts emphasize the need for clear policies and robust communication technologies to ensure remote work arrangements succeed long-term.

Economists note that remote work trends could help address Bangkok's chronic traffic congestion while distributing economic opportunities more evenly across the country.`,
      excerpt:
        '68% of Thai companies now offer flexible work arrangements in post-pandemic era.',
      status: ArticleStatus.PUBLISHED,
      viewCount: 567,
      categorySlug: 'business',
      tags: ['Remote Work', 'Thailand', 'Future', 'Technology'],
    },
    {
      title: 'Climate Action: Thailand Commits to Net Zero by 2065',
      content: `Thailand has formally committed to achieving carbon neutrality by 2050 and net-zero greenhouse gas emissions by 2065, aligning with global climate action efforts. The ambitious targets were announced at the COP30 climate summit, outlining comprehensive strategies for transitioning to a low-carbon economy.

The roadmap includes aggressive renewable energy deployment targets, with plans to generate 50% of electricity from renewable sources by 2035. Solar and wind power projects are being fast-tracked across the country, supported by substantial government investments and favorable regulatory frameworks.

The industrial sector, currently the largest source of carbon emissions, will undergo significant transformation through energy efficiency improvements, carbon capture technologies, and gradual phase-out of coal-fired power plants. The government has pledged financial support to help industries transition to cleaner production methods.

Reforestation initiatives and forest conservation programs form another crucial component of the strategy. Thailand aims to increase forest coverage from 32% to 40% of total land area, enhancing carbon sequestration capacity while protecting biodiversity.

Environmental groups have cautiously welcomed the commitments while emphasizing the importance of concrete implementation plans and accountability mechanisms. "Ambitious targets are necessary, but success will depend on consistent policy implementation and adequate funding," commented a spokesperson for Greenpeace Thailand.`,
      excerpt:
        'Thailand commits to carbon neutrality by 2050 and net-zero emissions by 2065.',
      status: ArticleStatus.PUBLISHED,
      viewCount: 432,
      categorySlug: 'environment',
      tags: ['Climate Change', 'Sustainability', 'Thailand', 'Policy'],
    },
    {
      title: 'Thai Education System Embraces Digital Transformation',
      content: `Thailand's Ministry of Education has unveiled a comprehensive digital transformation initiative aimed at modernizing the country's education system and preparing students for the challenges of the digital economy. The multi-billion-baht program will equip schools with advanced technology infrastructure and digital learning platforms.

Key components include providing tablets or laptops to students in underserved areas, deploying high-speed internet connectivity to rural schools, and training teachers in digital pedagogy. The initiative also emphasizes computational thinking and coding skills from primary school onwards, ensuring students develop essential digital literacy.

Digital learning platforms developed by Thai edtech startups will supplement traditional classroom instruction, offering personalized learning experiences adapted to individual student needs and pace. The platforms utilize AI algorithms to identify knowledge gaps and recommend targeted learning resources.

Minister of Education Dr. Trinuch Thienthong emphasized the importance of digital skills for Thailand's future competitiveness: "The jobs of tomorrow require digital fluency. We must ensure every Thai student, regardless of their background or location, has opportunities to develop these crucial skills."

The program also addresses concerns about screen time and digital wellbeing, incorporating guidelines for balanced technology use and promoting critical thinking about online information and digital citizenship.`,
      excerpt:
        'Ministry of Education launches comprehensive digital transformation initiative.',
      status: ArticleStatus.DRAFT,
      viewCount: 0,
      categorySlug: 'education',
      tags: ['Education', 'Technology', 'Thailand', 'Digital'],
    },
    {
      title: 'Bangkok Street Food: UNESCO Recognition Boosts Cultural Tourism',
      content: `Bangkok's vibrant street food culture has received UNESCO recognition as Intangible Cultural Heritage, acknowledging its historical significance and contribution to Thai identity. The designation is expected to boost cultural tourism and support thousands of street food vendors across the capital.

The recognition celebrates Bangkok's unique culinary landscape where generations-old recipes are prepared fresh daily on bustling street corners. From pad thai and som tam to grilled satay and mango sticky rice, Bangkok's street food offers authentic flavors at accessible prices, attracting both locals and international visitors.

The UNESCO designation comes with responsibilities to preserve traditional cooking methods and recipes while supporting vendors in meeting modern health and safety standards. The Bangkok Metropolitan Administration has launched initiatives to improve street food vending areas without compromising their authentic character.

Celebrity chef David Thompson, a long-time advocate for Thai cuisine, described the recognition as "long overdue acknowledgment of the culinary artistry practiced daily on Bangkok's streets." He emphasized that street food represents the authentic heart of Thai cooking traditions, passed down through generations.

Food tourism experts predict the UNESCO status will attract increased international attention to Bangkok's street food scene, potentially generating significant economic benefits for vendors and related businesses while celebrating an essential aspect of Thai cultural identity.`,
      excerpt:
        "Bangkok's street food culture receives UNESCO heritage recognition.",
      status: ArticleStatus.PUBLISHED,
      viewCount: 1876,
      categorySlug: 'lifestyle',
      tags: ['Food', 'Culture', 'Bangkok', 'UNESCO', 'Tourism'],
    },
    {
      title: 'Cryptocurrency Regulation: Thailand Sets Framework for Digital Assets',
      content: `Thailand's Securities and Exchange Commission has introduced comprehensive regulations for cryptocurrency and digital asset trading, establishing clear legal frameworks that balance innovation with investor protection. The new rules position Thailand as a leader in crypto regulation within Southeast Asia.

The regulatory framework requires cryptocurrency exchanges to register with the SEC, maintain adequate capital reserves, and implement robust security measures to protect customer assets. Digital asset service providers must also comply with anti-money laundering and know-your-customer regulations.

Despite the regulatory approach, authorities emphasize their commitment to fostering blockchain innovation. The regulations include provisions for digital asset-backed securities and tokenized real estate, potentially unlocking new investment opportunities for Thai investors.

Financial experts view the regulations as a positive development that will enhance market credibility and attract institutional investment to Thailand's digital asset sector. "Clear regulations reduce uncertainty and risk, making the market more attractive to serious investors," explained Dr. Pornthip Krisjatorn, a financial technology researcher.

The regulations come as cryptocurrency adoption grows among Thai investors, particularly younger generations seeking alternative investment opportunities. However, authorities continue to caution retail investors about the inherent volatility and risks associated with digital assets.`,
      excerpt:
        'SEC introduces comprehensive cryptocurrency regulations for Thai market.',
      status: ArticleStatus.DRAFT,
      viewCount: 0,
      categorySlug: 'business',
      tags: ['Cryptocurrency', 'Finance', 'Thailand', 'Regulation'],
    },
    {
      title: 'Mental Health Awareness: Thailand Tackles Silent Epidemic',
      content: `Thailand is launching a national mental health awareness campaign to address what public health officials describe as a "silent epidemic" affecting millions of citizens. The initiative aims to reduce stigma surrounding mental health issues and improve access to psychological support services.

Recent surveys indicate that approximately 28% of Thai adults experience symptoms of anxiety or depression, with rates particularly high among young adults and urban populations. The pandemic exacerbated these trends, highlighting inadequate mental health infrastructure and limited public awareness.

The campaign includes mental health education programs in schools, workplace wellness initiatives, and expansion of telepsychiatry services to reach underserved rural communities. The government has committed to doubling the mental health budget over the next five years and training additional mental health professionals.

Dr. Amporn Benjapolpitak, Director of the Department of Mental Health, emphasizes the importance of changing societal attitudes: "Mental health is just as important as physical health. We need to create an environment where people feel comfortable seeking help without fear of judgment or discrimination."

Celebrity advocates and influencers have joined the campaign, sharing personal mental health experiences to normalize conversations about psychological wellbeing. The initiative has resonated particularly strongly with younger generations active on social media platforms.`,
      excerpt:
        'National mental health campaign aims to reduce stigma and improve services.',
      status: ArticleStatus.PUBLISHED,
      viewCount: 654,
      categorySlug: 'health',
      tags: ['Mental Health', 'Thailand', 'Healthcare', 'Social Issues'],
    },
    {
      title: 'Thai Film Industry Gains International Recognition at Cannes',
      content: `Thai cinema achieved a historic milestone at the Cannes Film Festival with director Apichatpong Weerasethakul's latest film winning the prestigious Palme d'Or. The victory marks Thailand's growing influence in international cinema and showcases the country's unique storytelling traditions.

The award-winning film, a meditation on memory and mortality set against Thailand's lush natural landscapes, exemplifies the distinctive visual style and contemplative narratives that have become hallmarks of contemporary Thai cinema. Critics praised the film's poetic imagery and profound exploration of universal human themes through distinctly Thai cultural perspectives.

The success at Cannes follows increasing international recognition for Thai filmmakers, with several recent productions securing distribution deals for global markets. Film industry experts attribute this rising profile to Thailand's strong film school programs, government support for independent cinema, and the creative vision of a new generation of directors.

The achievement is expected to boost Thailand's film tourism industry, with international visitors seeking to experience the locations featured in award-winning productions. Several Thai provinces have already reported increased interest from film producers looking for authentic Southeast Asian settings.

Thailand's creative economy officials view the Cannes victory as validation of long-term investments in arts and culture sectors, demonstrating that creative industries can generate both cultural prestige and economic value.`,
      excerpt:
        "Thai director wins Palme d'Or at Cannes Film Festival, elevating country's cinema profile.",
      status: ArticleStatus.PUBLISHED,
      viewCount: 789,
      categorySlug: 'entertainment',
      tags: ['Movies', 'Culture', 'Thailand', 'International'],
    },
    {
      title: 'Cybersecurity Challenges in Thailand Digital Economy Era',
      content: `As Thailand accelerates its digital economy transformation, cybersecurity threats have emerged as a critical challenge requiring urgent attention from both government and private sectors. Recent data indicates a 65% increase in cyberattacks targeting Thai organizations during the past year.

Ransomware attacks on businesses and critical infrastructure have become increasingly sophisticated, with hackers exploiting vulnerabilities in remote work systems and legacy IT infrastructure. Financial institutions and healthcare providers represent prime targets due to the sensitive nature of data they handle.

The National Cyber Security Agency has responded by launching comprehensive cybersecurity awareness programs and establishing rapid response teams to assist organizations under attack. New regulations require companies handling personal data to implement robust security measures and report breaches within 72 hours.

Private sector cybersecurity investments have surged as companies recognize the potential costs of data breaches. Major Thai corporations are recruiting cybersecurity professionals and implementing advanced threat detection systems, though a shortage of qualified cybersecurity specialists remains a constraint.

Experts emphasize that cybersecurity must be understood as a fundamental business priority rather than merely a technical issue. "Every employee is a potential vulnerability. Comprehensive cybersecurity requires both technology solutions and human awareness training," explained cybersecurity consultant Siriporn Chavananon.

The government is also promoting cybersecurity education programs at universities to develop the next generation of security professionals needed to protect Thailand's digital future.`,
      excerpt:
        'Cyberattacks on Thai organizations surge 65% as digital economy expands.',
      status: ArticleStatus.DRAFT,
      viewCount: 0,
      categorySlug: 'technology',
      tags: ['Cybersecurity', 'Technology', 'Thailand', 'Digital'],
    },
  ];

  // Create articles
  let createdCount = 0;
  for (const articleData of articlesData) {
    const slug = slugify(articleData.title);
    const existingArticle = await articleRepository.findOne({
      where: { slug },
    });

    if (!existingArticle) {
      // Find category by slug
      const category = categories.find(
        (cat) => cat.slug === articleData.categorySlug,
      );
      if (!category) {
        console.log(
          `  ! Warning: Category '${articleData.categorySlug}' not found for article: ${articleData.title}`,
        );
        continue;
      }

      // Select random author from editors
      const author = users[Math.floor(Math.random() * users.length)];

      // Find tags by name
      const articleTags = allTags.filter((tag) =>
        articleData.tags.includes(tag.name),
      );

      // Create article
      const articlePayload: any = {
        title: articleData.title,
        slug,
        content: articleData.content,
        excerpt: articleData.excerpt,
        categoryId: category.id,
        authorId: author.id,
        status: articleData.status,
        viewCount: articleData.viewCount,
        tags: articleTags,
      };

      // Set publishedAt only for published articles
      if (articleData.status === ArticleStatus.PUBLISHED) {
        articlePayload.publishedAt = new Date(
          Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000),
        ); // Random date within last 30 days
      }

      const article = articleRepository.create(articlePayload);

      await articleRepository.save(article);
      createdCount++;
      console.log(
        `  ✓ Created article: ${articleData.title} (${articleData.status})`,
      );
    } else {
      console.log(`  - Article already exists: ${articleData.title}`);
    }
  }

  console.log(
    `Articles seeded successfully! Created ${createdCount} new articles.\n`,
  );
}
