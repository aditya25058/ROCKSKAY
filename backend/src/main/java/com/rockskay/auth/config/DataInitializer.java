package com.rockskay.auth.config;

import com.rockskay.auth.entity.Company;
import com.rockskay.auth.entity.Job;
import com.rockskay.auth.repository.CompanyRepository;
import com.rockskay.auth.repository.JobRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

        private final CompanyRepository companyRepository;
        private final JobRepository jobRepository;

        public DataInitializer(CompanyRepository companyRepository, JobRepository jobRepository) {
                this.companyRepository = companyRepository;
                this.jobRepository = jobRepository;
        }

        @Override
        @Transactional
        public void run(String... args) throws Exception {
                System.out.println("--- DATA INITIALIZER: STARTING MASTER SYNC ---");

                // Clean slate to resolve reported duplication issues
                try {
                        System.out.println("Cleaning up existing jobs and companies...");
                        jobRepository.deleteAll();
                        companyRepository.deleteAll();
                } catch (Exception e) {
                        System.err.println("Note: Partial cleanup performed. Some nodes may have dependencies.");
                }

                seedCompaniesAndJobs();

                System.out.println("--- DATA INITIALIZER: MASTER SYNC COMPLETE ---");
        }

        private void seedCompaniesAndJobs() {
                // --- COMPANIES ---
                Company google = saveCompany("Google", "Technology", "Mountain View, CA",
                                "Google's mission is to organize the world's information.", "https://google.com",
                                "100,000+", "1998");
                Company stripe = saveCompany("Stripe", "Fintech", "San Francisco, CA",
                                "Stripe is a financial infrastructure platform.", "https://stripe.com", "7,000+",
                                "2010");
                Company microsoft = saveCompany("Microsoft", "Technology", "Redmond, WA",
                                "Microsoft enables digital transformation.", "https://microsoft.com", "200,000+",
                                "1975");
                Company openai = saveCompany("OpenAI", "Artificial Intelligence", "San Francisco, CA",
                                "OpenAI is an AI research and deployment company.", "https://openai.com", "500+",
                                "2015");
                Company amazon = saveCompany("Amazon", "Cloud Computing", "Seattle, WA",
                                "Earth's most customer-centric company.", "https://amazon.com", "1,500,000+", "1994");
                Company adobe = saveCompany("Adobe", "Software", "San Jose, CA",
                                "Changing the world through digital experiences.", "https://adobe.com", "26,000+",
                                "1982");
                Company tesla = saveCompany("Tesla", "Automotive", "Austin, TX",
                                "Accelerating the world's transition to sustainable energy.", "https://tesla.com",
                                "70,000+", "2003");
                Company netflix = saveCompany("Netflix", "Entertainment", "Los Gatos, CA",
                                "Entertaining the world with stories.", "https://netflix.com", "12,000+", "1997");
                Company airbnb = saveCompany("Airbnb", "Hospitality", "San Francisco, CA",
                                "Belong anywhere.", "https://airbnb.com", "6,000+", "2008");
                Company uber = saveCompany("Uber", "Transportation", "San Francisco, CA",
                                "Movement is what we power.", "https://uber.com", "22,000+", "2009");
                Company slack = saveCompany("Slack", "Software", "San Francisco, CA",
                                "Where work happens.", "https://slack.com", "2,500+", "2009");
                Company spacex = saveCompany("SpaceX", "Aerospace", "Hawthorne, CA",
                                "Making humanity multi-planetary.", "https://spacex.com", "12,000+", "2002");
                Company coinbase = saveCompany("Coinbase", "Fintech", "Remote",
                                "Increasing economic freedom in the world.", "https://coinbase.com", "3,000+", "2012");
                Company spotify = saveCompany("Spotify", "Entertainment", "Stockholm, Sweden",
                                "Unlocking the potential of human creativity.", "https://spotify.com", "9,000+",
                                "2006");
                Company salesforce = saveCompany("Salesforce", "Software", "San Francisco, CA",
                                "The world's #1 CRM.", "https://salesforce.com", "79,000+", "1999");
                Company reddit = saveCompany("Reddit", "Social Media", "San Francisco, CA",
                                "The front page of the internet.", "https://reddit.com", "2,000+", "2005");
                Company discord = safeSaveCompany("Discord", "Software", "San Francisco, CA",
                                "Your place to talk.", "https://discord.com", "900+", "2015");

                // --- JOBS ---
                saveJob("Staff Software Engineer", "Google", "Mountain View, CA", "$220k - $310k",
                                "Lead core projects.", "Java, Distributed Systems", google);
                saveJob("L4 Software Engineer", "Google", "Bangalore, India", "₹45L - ₹65L", "Scale Search indexing.",
                                "C++, Java", google);
                saveJob("Principal Designer", "Stripe", "Remote", "$180k - $250k", "Design the future of payments.",
                                "Figma, React", stripe);
                saveJob("Azure Cloud Architect", "Microsoft", "Redmond, WA", "$170k - $230k",
                                "Help customers build on Azure.", "Azure, Kubernetes", microsoft);
                saveJob("AI Research Specialist", "OpenAI", "San Francisco, CA", "$300k - $450k", "Work on LLMs.",
                                "PyTorch, Python", openai);
                saveJob("SDE II (AWS)", "Amazon", "Bangalore, India", "₹40L - ₹60L", "Develop S3 core features.",
                                "Java, AWS", amazon);
                saveJob("UI/UX Lead", "Adobe", "San Jose, CA", "$160k - $210k", "Lead design for Creative Cloud.",
                                "UI/UX, Figma", adobe);
                saveJob("Full Stack Engineer", "Tesla", "Austin, TX", "$140k - $190k", "Build the Tesla app.",
                                "React, Node, Go", tesla);
                saveJob("Autopilot Backend Engineer", "Tesla", "Palo Alto, CA", "$180k - $260k",
                                "Develop low-latency pipelines.", "C++, Rust", tesla);
                saveJob("Senior Data Scientist", "Netflix", "Los Gatos, CA", "$250k - $400k",
                                "Optimize content recommendations.", "Python, Scala, Spark", netflix);
                saveJob("Engineering Manager", "Airbnb", "Remote", "$220k - $300k", "Lead the Payments node.",
                                "Leadership, Architecture", airbnb);
                saveJob("Product Designer", "Uber", "San Francisco, CA", "$130k - $185k",
                                "Redesign the rider experience.", "Figma, Prototypes", uber);
                saveJob("Backend Infrastructure Lead", "Slack", "Remote", "$190k - $270k", "Scale real-time messaging.",
                                "Go, Java, AWS", slack);
                saveJob("Propulsion Engineer", "SpaceX", "Hawthorne, CA", "$120k - $180k",
                                "Design Raptor engine components.", "Thermodynamics, C++", spacex);
                saveJob("Crypto Compliance Engineer", "Coinbase", "Remote", "$150k - $210k",
                                "Build anti-money laundering tools.", "Solidity, Go", coinbase);
                saveJob("System Reliability Engineer", "Spotify", "Stockholm, Sweden", "700k - 900k SEK",
                                "Keep the music node loud.", "Kubernetes, Python", spotify);
                saveJob("Revenue Architecture Lead", "Salesforce", "San Francisco, CA", "$200k - $290k",
                                "Architect enterprise billing.", "Java, Apex", salesforce);
                saveJob("Community Platform Engineer", "Reddit", "Remote", "$150k - $210k", "Scale the front page.",
                                "Python, Go", reddit);
                saveJob("Voice Engineering Specialist", "Discord", "San Francisco, CA", "$170k - $240k",
                                "Improve RTC protocols.", "WebRTC, C++", discord);

                // More listings
                saveJob("Senior Architect", "Microsoft", "London, UK", "£90k - £130k", "Cloud transformation lead.",
                                "Azure, C#", microsoft);
                saveJob("Junior Developer", "Amazon", "Tokyo, Japan", "¥7M - ¥9M", "Entry level logistics node.",
                                "Java, AWS", amazon);
                saveJob("DevOps Architect", "Google", "Munich, Germany", "€85k - €120k", "Infrastructure automation.",
                                "Terraform, GCP", google);
                saveJob("Technical Product Manager", "Stripe", "Dublin, Ireland", "€100k - €140k",
                                "Drive API adoption.", "Product, SQL", stripe);

                saveJob("Frontend Developer", "WebNodes", "Remote", "$80k - $120k", "Build React apps.", "React, TS",
                                null);
                saveJob("Backend Developer", "DataFlux", "New York, NY", "$110k - $160k", "Build robust APIs.",
                                "Node, Postgres", null);
                saveJob("QA Automation Lead", "QualityArch", "Austin, TX", "$100k - $140k", "Lead testing efforts.",
                                "Selenium, Java", null);
                saveJob("Cloud Security Specialist", "SafeHarbor", "Remote", "$130k - $180k",
                                "Secure cloud perimeters.", "AWS, Security", null);
                saveJob("System Architect", "GlobalSystems", "Singapore", "$140k - $200k", "Scale enterprise nodes.",
                                "Java, AWS", null);
                saveJob("Data Engineer", "InfoLoop", "Toronto, Canada", "$90k - $130k", "Design data pipelines.",
                                "Python, SQL", null);
                saveJob("UX Researcher", "UserFirst", "Berlin, Germany", "€60k - €85k", "Understand user flows.",
                                "UX Research", null);
                saveJob("ML Engineer", "SmartNodes", "Tel Aviv, Israel", "$120k - $180k", "Build predictive models.",
                                "Python, TF", null);
                saveJob("Golang Specialist", "FastPath", "San Francisco, CA", "$160k - $220k",
                                "Optimization high-speed APIs.", "Go", null);
                saveJob("Flutter Developer", "MobileFlow", "Remote", "$90k - $130k", "Cross-platform development.",
                                "Dart, Flutter", null);
                saveJob("Platform Engineer", "InfraLayer", "London, UK", "£100k - £140k", "Internal dev platforms.",
                                "Kubernetes, Go", null);
        }

        private Company saveCompany(String name, String industry, String loc, String desc, String website,
                        String empCount, String founded) {
                Company c = new Company();
                c.setName(name);
                c.setIndustry(industry);
                c.setLocation(loc);
                c.setDescription(desc);
                c.setWebsite(website);
                c.setEmployeeCount(empCount);
                c.setFoundedYear(founded);
                c.setLogoUrl("https://logo.clearbit.com/"
                                + website.replace("https://", "").replace("http://", "").split("/")[0]);
                c.setBannerUrl("https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1500&q=80");
                return companyRepository.save(c);
        }

        private Company safeSaveCompany(String name, String industry, String loc, String desc, String website,
                        String empCount, String founded) {
                return companyRepository.findByNameIgnoreCase(name).stream().findFirst()
                                .orElseGet(() -> saveCompany(name, industry, loc, desc, website, empCount, founded));
        }

        private void saveJob(String title, String companyName, String loc, String salary, String desc, String skills,
                        Company companyEntity) {
                Job job = new Job();
                job.setTitle(title);
                job.setCompany(companyName);
                job.setLocation(loc);
                job.setSalary(salary);
                job.setDescription(desc);
                job.setRequiredSkills(skills);
                job.setCompanyEntity(companyEntity);
                jobRepository.save(job);
        }
}
