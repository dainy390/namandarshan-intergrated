const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../server/.env') });

const Temple = require('../api/models/Temple');
const Darshan = require('../api/models/Darshan');
const Prasadam = require('../api/models/Prasadam');
const Chadhava = require('../api/models/Chadhava');

// 1. General Temple SEO Data Map
const seoDataMap = {
    "ram janmabhoomi": {
        description: "Book your Ram Mandir Ayodhya Darshan online! Secure free passes for a divine experience at Shri Ram Janmabhoomi Temple. Plan your pilgrimage to Ayodhya today.",
        keywords: "Ram Janmabhoomi Temple Ayodhya Darshan booking, Ram Mandir Ayodhya Darshan online booking, Ayodhya Temple booking, Ram Janmabhoomi Darshan pass, Ram Mandir Aarti booking"
    },
    "ram mandir": {
        description: "Book your Ram Mandir Ayodhya Darshan online! Secure free passes for a divine experience at Shri Ram Janmabhoomi Temple. Plan your pilgrimage to Ayodhya today.",
        keywords: "Ram Janmabhoomi Temple Ayodhya Darshan booking, Ram Mandir Ayodhya Darshan online booking, Ayodhya Temple booking, Ram Janmabhoomi Darshan pass, Ram Mandir Aarti booking"
    },
    "kashi vishwanath": {
        description: "Plan your spiritual journey to the sacred Kashi Vishwanath Temple in Varanasi with hassle-free online darshan booking. Experience the divine presence of Lord Shiva at one of the 12 Jyotirlingas.",
        keywords: "Kashi Vishwanath Temple, Varanasi darshan booking, Kashi Vishwanath online booking, Kashi Temple tickets, Vishwanath Mandir Varanasi, Lord Shiva temple"
    },
    "kashi": {
        description: "Plan your spiritual journey to the sacred Kashi Vishwanath Temple in Varanasi with hassle-free online darshan booking. Experience the divine presence of Lord Shiva at one of the 12 Jyotirlingas.",
        keywords: "Kashi Vishwanath Temple, Varanasi darshan booking, Kashi Vishwanath online booking, Kashi Temple tickets, Vishwanath Mandir Varanasi, Lord Shiva temple"
    },
    "mahakaleshwar": {
        description: "Book your Mahakaleshwar Jyotirlinga Darshan and Bhasma Aarti online for a blessed, queue-free Ujjain pilgrimage. Secure your VIP Darshan pass today!",
        keywords: "Mahakaleshwar Darshan booking, Ujjain Mahakal online booking, Mahakaleshwar Bhasma Aarti booking, Mahakal Darshan online, Mahakaleshwar VIP Darshan"
    },
    "banke bihari": {
        description: "Experience divine bliss at Banke Bihari Temple Vrindavan, one of India's most revered Krishna temples. Witness the unique darshan of Banke Bihari Ji in the sacred city of Vrindavan.",
        keywords: "Banke Bihari Temple Vrindavan, Vrindavan Darshan, Banke Bihari Darshan Timings, Krishna Temple Vrindavan, Lord Krishna Vrindavan"
    },
    "jagannath": {
        description: "Experience divine bliss with Jagannath Temple Puri Darshan. Plan your spiritual journey to this sacred Char Dham site in Odisha, home to Lord Jagannath, Balabhadra, and Subhadra.",
        keywords: "Jagannath Temple Puri Darshan, Puri Jagannath Darshan, Lord Jagannath Temple Puri, Jagannath Puri Pilgrimage, Puri Temple Darshan"
    },
    "vaishno devi": {
        description: "Plan your spiritual journey to Mata Vaishno Devi with ease! Book your Vaishno Devi Darshan and Yatra services online through the official Shri Mata Vaishno Devi Shrine Board website.",
        keywords: "Vaishno Devi Darshan booking, Vaishno Devi online booking, Mata Vaishno Devi Yatra booking, Vaishno Devi registration, Vaishno Devi Yatra online"
    },
    "tirupati": {
        description: "Plan your spiritual journey to Tirupati Balaji with hassle-free online darshan booking. Secure your TTD Special Entry Darshan tickets and other sevas in advance.",
        keywords: "Tirupati Balaji Darshan online booking, Tirupati Darshan tickets online, TTD online booking, Tirumala Balaji e-darshan"
    },
    "shirdi": {
        description: "Book your Shirdi Sai Baba Darshan online effortlessly. Secure your spot, skip long queues, and experience divine blessings. Easy, fast & secure booking.",
        keywords: "Shirdi Sai Baba Darshan booking, Shirdi Darshan online booking, Sai Baba Darshan booking Shirdi, Book Shirdi Sai Baba Darshan, Shirdi temple online booking"
    },
    "siddhivinayak": {
        description: "Experience divine blessings at Shree Siddhivinayak Temple in Prabhadevi, Mumbai, one of India's most revered Lord Ganesha temples, known for fulfilling wishes.",
        keywords: "Siddhivinayak Temple Mumbai, Siddhivinayak Darshan, Lord Ganesha Temple Mumbai, Mumbai Siddhivinayak, Siddhivinayak Temple Mumbai darshan timings"
    },
    "somnath": {
        description: "Embark on a spiritual journey to the sacred Somnath Temple in Gujarat, the first of the twelve Jyotirlingas of Lord Shiva. Experience divine darshan and witness powerful aartis.",
        keywords: "Somnath Temple, Somnath Darshan, Gujarat Temple, Jyotirlinga, Lord Shiva Temple, Somnath Mahadev, Prabhas Patan"
    },
    "omkareshwar": {
        description: "Visit Omkareshwar Jyotirlinga, the sacred island shaped like 'Om'. Book your darshan and abhishek rituals at this powerful Shiva temple in Madhya Pradesh.",
        keywords: "Omkareshwar Jyotirlinga, Omkareshwar Darshan, Omkareshwar Temple MP, Shiva Temple Narmada, Jyotirlinga Darshan"
    },
    "trimbakeshwar": {
        description: "Plan your visit to Trimbakeshwar Jyotirlinga near Nashik. Famous for its unique three-faced linga representing Brahma, Vishnu, and Mahesh. Book your Kaal Sarp Dosh Puja.",
        keywords: "Trimbakeshwar Jyotirlinga, Trimbakeshwar Temple Nashik, Kaal Sarp Dosh Puja Trimbakeshwar, Shiva Temple Nashik, Jyotirlinga Maharashtra"
    },
    "badrinath": {
        description: "Pilgrimage to Badrinath Dham, the abode of Lord Vishnu in the Himalayas. Part of the Chardham Yatra. Check temple opening dates and booking information.",
        keywords: "Badrinath Dham, Badrinath Temple, Chardham Yatra, Lord Vishnu Temple, Badrinath Darshan"
    },
    "kedarnath": {
        description: "Trek to the holy Kedarnath Temple, one of the 12 Jyotirlingas amidst the Garhwal Himalayas. Book your Yatra registration and helicopter services online.",
        keywords: "Kedarnath Temple, Kedarnath Yatra, Kedarnath Helicopter Booking, Jyotirlinga Himalayas, Shiva Temple Kedarnath"
    },
    "dwarkadhish": {
        description: "Embark on a spiritual journey to the sacred Dwarkadhish Temple in Dwarka, Gujarat. Witness the majestic Chalukya architecture and partake in soul-stirring aarti ceremonies.",
        keywords: "Dwarkadhish Temple, Dwarka Gujarat, Darshan, Lord Krishna, Jagat Mandir, Char Dham, Pilgrimage, Hindu Temple"
    },
    "golden temple": {
        description: "Experience divine peace at Golden Temple Amritsar (Sri Harmandir Sahib). Plan your spiritual Darshan to Sikhism's holiest shrine in Punjab, India.",
        keywords: "Golden Temple Amritsar Darshan, Sri Harmandir Sahib Darshan, Amritsar Golden Temple, Harmandir Sahib Amritsar, Sikh pilgrimage"
    },
    "meenakshi": {
        description: "Experience divine grace at the iconic Meenakshi Amman Temple in Madurai. Marvel at its Dravidian architecture, towering gopurams, and the sacred shrines of Goddess Meenakshi.",
        keywords: "Meenakshi Temple Madurai darshan, Meenakshi Amman Temple, Madurai Meenakshi Temple, Meenakshi Temple darshan timings, Madurai temple visit"
    },
    "brihadeeswarar": {
        description: "Explore the Brihadeeswarar Temple in Thanjavur, a UNESCO World Heritage site and Chola architectural marvel. Dedicated to Lord Shiva, this ancient temple boasts a towering vimana.",
        keywords: "Brihadeeswarar Temple Thanjavur, Thanjavur Big Temple, Periya Kovil Thanjavur, Rajarajeswaram Temple, UNESCO World Heritage Thanjavur"
    },
    "konark": {
        description: "Discover the awe-inspiring Konark Sun Temple in Odisha, a 13th-century UNESCO World Heritage Site. This architectural masterpiece is designed as a gigantic stone chariot.",
        keywords: "Konark Sun Temple, Konark Odisha, Sun Temple, UNESCO World Heritage, Odisha Tourism, Kalinga Architecture"
    },
    "lotus temple": {
        description: "Discover the iconic Lotus Temple in Delhi, a Baháʼí House of Worship renowned for its breathtaking lotus-shaped architecture and serene ambiance.",
        keywords: "Lotus Temple Delhi, Baháʼí House of Worship, Delhi tourist attractions, lotus-shaped temple, white marble architecture, spiritual landmark Delhi"
    },
    "akshardham": {
        description: "Discover Swaminarayan Akshardham, the World's Largest Comprehensive Hindu Temple, located in New Delhi. Immerse yourself in 10,000 years of Indian culture and spirituality.",
        keywords: "Akshardham Temple Delhi, Swaminarayan Akshardham, Delhi tourist attractions, Hindu temple Delhi, largest Hindu temple, Delhi sightseeing"
    },
    "prem mandir": {
        description: "Immerse yourself in divine love at Prem Mandir, Vrindavan. Witness the breathtaking white marble architecture, intricate carvings, and spiritual darshan of Radha Krishna.",
        keywords: "Prem Mandir, Vrindavan, Darshan, Radha Krishna Temple, Sita Ram Temple, Divine Love, White Marble Temple, Vrindavan Temples"
    },
    "iskcon": {
        description: "Discover spiritual serenity at the iconic ISKCON Temple Bangalore. Plan your visit to one of the world's largest Krishna temples, dedicated to Radha Krishna.",
        keywords: "ISKCON Bangalore darshan, ISKCON Temple Bangalore timings, Hare Krishna Temple Bangalore, ISKCON Bangalore address, Radha Krishna temple Bangalore"
    },
    "dakshineswar": {
        description: "Experience divine peace at Dakshineswar Kali Temple, Kolkata. Discover its rich history, stunning Nava-Ratna architecture, and deep spiritual connection with Sri Ramakrishna Paramahamsa.",
        keywords: "Dakshineswar Kali Temple Kolkata, Dakshineswar Temple, Kolkata Kali Temple, Goddess Kali Temple, Bhavatarini Temple"
    },
    "baidyanath": {
        description: "Experience divine bliss at Baidyanath Dham, Deoghar – a revered Jyotirlinga and Shakti Peetha. Plan your spiritual journey to Baba Dham for a soul-stirring darshan.",
        keywords: "Baidyanath Dham Deoghar, Baidyanath Jyotirlinga, Baba Baidyanath Temple, Deoghar Darshan, Jyotirlinga Darshan, Baba Dham"
    },
    "kalighat": {
        description: "Embark on a spiritual journey to the revered Kalighat Kali Temple in Kolkata, one of the 51 Shakti Peeths. Experience powerful darshan and seek blessings at this iconic pilgrimage site.",
        keywords: "Kalighat Kali Temple, Kolkata Kalighat Temple, Kalighat Darshan, Goddess Kali Temple Kolkata, Shakti Peeth Kolkata, Kalighat Temple Timings"
    },
    "udupi": {
        description: "Experience divine tranquility at Udupi Sri Krishna Matha. Witness Lord Krishna through the Kanakana Kindi, explore ancient traditions, and partake in daily darshan.",
        keywords: "Udupi Sri Krishna Matha, Udupi Krishna Temple, Sri Krishna Darshan, Udupi Temple, Krishna Matha Udupi, Kanakana Kindi"
    },
    "varadharaja": {
        description: "Experience the divine presence of Lord Vishnu at Varadharaja Perumal Temple in Kanchipuram. Known for its stunning Dravidian architecture and rich spiritual heritage.",
        keywords: "Varadharaja Perumal Temple, Kanchipuram, Darshan, Varadaraja Perumal, Vishnu Temple, Divya Desam, Athi Varadar"
    },
    "airavatesvara": {
        description: "Experience divine darshan at Airavatesvara Temple, a UNESCO World Heritage site in Darasuram. Marvel at exquisite 12th-century Chola architecture and intricate sculptures.",
        keywords: "Airavatesvara Temple Darasuram, Airavatesvara Temple Darshan, Darasuram Temple, Chola Temple Darasuram, Lord Shiva Temple Darasuram"
    },
    "vontimitta": {
        description: "Experience divine tranquility at Vontimitta Kodandarama Swamy Temple. Dedicated to Lord Rama, this ancient Vijayanagara temple is renowned for its idols carved from a single stone.",
        keywords: "Vontimitta Kodandarama Swamy Temple, Kodandarama Swamy Temple Vontimitta, Vontimitta Temple, Lord Rama Temple Andhra Pradesh, Kadapa District Temples"
    },
    "sabarimala": {
        description: "Plan your pilgrimage to the sacred Sabarimala Sree Dharma Sastha Temple by booking your darshan online. Utilize the official Sabarimala Virtual Q system.",
        keywords: "Sabarimala darshan booking, Sabarimala online booking, Sabarimala Virtual Q, Lord Ayyappa darshan, Sabarimala ticket booking"
    },
    "durga malleswara": {
        description: "Experience divine blessings at Sri Durga Malleswara Swamy Varla Devasthanam, also revered as Kanaka Durga Temple, located atop Indrakeeladri Hill in Vijayawada.",
        keywords: "Kanaka Durga Temple, Vijayawada Temple, Durga Temple, Malleswara Swamy Temple, Indrakeeladri Temple, Vijayawada Darshan"
    },
    "bhimashankar": {
        description: "Plan your spiritual journey to Bhimashankar Jyotirlinga. Get official information on darshan booking, VIP passes, and puja.",
        keywords: "Bhimashankar Temple, Bhimashankar darshan booking, Bhimashankar online booking, Jyotirlinga darshan, Bhimashankar VIP pass, Bhimashankar puja booking"
    }
};

// 2. Darshan Specific SEO Data Map
const darshanSeoDataMap = {
    "vontimitta": {
        description: "Visit Vontimitta Kodandarama Swamy Temple for a divine darshan. Note: Online booking is not usually available; tickets for special darshan can be purchased at the temple counter.",
        keywords: "Vontimitta Temple Darshan, Kodandarama Swamy Darshan timings, Vontimitta special darshan ticket, Kadapa Temple Darshan"
    },
    "sabarimala": {
        description: "Official Sabarimala Virtual Q booking for Mandala-Makaravilakku season. Reserve your darshan slot online through the Travancore Devaswom Board for a seamless pilgrimage.",
        keywords: "Sabarimala Virtual Q Booking, Sabarimala Online Booking, Lord Ayyappa Darshan Tickets, Sabarimala Q Coupon, Mandala Makaravilakku Registration"
    },
    "ram mandir": {
        description: "Plan your Ram Mandir Darshan in Ayodhya. While general entry is free, check specific Aarti booking slots and guidelines for a smooth spiritual visit to the Ram Janmabhoomi.",
        keywords: "Ram Mandir Darshan Booking, Ram Janmabhoomi Aarti Pass, Ayodhya Temple Darshan Slots, Ram Mandir Entry Pass"
    },
    "kashi": {
        description: "Book Sugam Darshan for Kashi Vishwanath Temple online. Skip the long lines and experience a hassle-free divine visit to Lord Shiva in Varanasi using the official booking portal.",
        keywords: "Kashi Vishwanath Sugam Darshan Booking, Varanasi Temple VIP Pass, Kashi Vishwanath Online Ticket, Sugam Darshan Varanasi"
    },
    "mahakaleshwar": {
        description: "Secure your Mahakaleshwar Bhasma Aarti booking online! Advance reservation is mandatory for this unique early morning ritual. Check availability and book your slot now.",
        keywords: "Mahakaleshwar Bhasma Aarti Booking, Ujjain Mahakal Darshan Booking, Bhasma Aarti Online Registration, Mahakaleshwar VIP Darshan"
    },
    "dwarkadhish": {
        description: "Plan your divine Dwarkadhish Temple Darshan. Check Mangla Aarti timings and open visiting hours to experience the presence of Lord Krishna. Queue management is available on-site.",
        keywords: "Dwarkadhish Temple Darshan Timings, Dwarka Aarti Schedule, Dwarkadhish Mandir Visiting Hours, Bet Dwarka Darshan"
    },
    "kedarnath": {
        description: "Register for Kedarnath Yatra and book helicopter services online. Registration is mandatory for your Chardham Yatra pilgrimage to the Himalayas. Secure your slot in advance.",
        keywords: "Kedarnath Yatra Registration, Kedarnath Helicopter Booking, Kedarnath Darshan Pass, Chardham Yatra Branding"
    },
    "vaishno devi": {
        description: "Register for Vaishno Devi Yatra Parchi online via the Shrine Board website. Book helicopter tickets and battery car services for a comfortable pilgrimage to Mata Vaishno Devi.",
        keywords: "Vaishno Devi Yatra Parchi Booking, Vaishno Devi Helicopter Ticket, Mata Vaishno Devi Online Registration, Katra to Bhawan Helicopter"
    },
    "durga malleswara": {
        description: "Book Kanaka Durga Temple darshan tickets online. Choose from Pratyaksha Seva, Paroksha Seva, or standard darshan slots for a divine experience at Indrakeeladri, Vijayawada.",
        keywords: "Kanaka Durga Darshan Booking, Vijayawada Durga Temple Tickets, Indrakeeladri Seva Booking, Kanaka Durga Online Service"
    },
    "tirupati": {
        description: "Book TTD INR 300 Special Entry Darshan tickets online for a quick and convenient visit to Lord Venkateswara. Check slot availability and book in advance via the official portal.",
        keywords: "TTD 300 Rs Ticket Booking, Tirumala Special Entry Darshan, TTD Online Booking, Tirupati Darshan SlotsAvailability"
    },
    "bhimashankar": {
        description: "Plan your Bhimashankar Jyotirlinga darshan. Check official updates for renovation closures or VIP pass availability. Experience the divine in the Sahyadri hills.",
        keywords: "Bhimashankar Darshan Pass, Bhimashankar Jyotirlinga VIP Ticket, Bhimashankar Temple Timings, Pune to Bhimashankar Darshan"
    },
    "somnath": {
        description: "Book Somnath Temple Puja and Aarti online. Experience the grandeur of the first Jyotirlinga with convenient e-booking services for a seamless spiritual journey.",
        keywords: "Somnath Temple Aarti Booking, Somnath Puja Online, Somnath Jyotirlinga Darshan Ticket, Prabhas Patan Darshan"
    },
    "dakshineswar": {
        description: "Visit Dakshineswar Kali Temple for a peaceful darshan. Check Skywalk timings and temple opening hours to plan your visit to Goddess Bhavatarini without hassle.",
        keywords: "Dakshineswar Temple Timings, Dakshineswar Skywalk Time, Kali Temple Kolkata Darshan, Bhavatarini Mandir Visit"
    },
    "siddhivinayak": {
        description: "Book Shree Siddhivinayak Temple Angaraki Chaturthi and general darshan online. Use the temple app for QR code entry to potential skip long queues in Mumbai.",
        keywords: "Siddhivinayak Darshan Booking, Siddhivinayak QR Code Entry, Angaraki Chaturthi Booking, Mumbai Ganpati Darshan"
    },
    "baidyanath": {
        description: "Book Sheeghra Darshan for Baidyanath Dham Deoghar online to skip the long queues. Secure your VIP status for a hassle-free pilgrimage to Baba Dham.",
        keywords: "Baidyanath Dham Sheeghra Darshan, Baba Dham VIP Pass, Deoghar Temple Online Booking, Baidyanath Jyotirlinga Fast Entry"
    },
    "omkareshwar": {
        description: "Book special Abhishek and Puja at Omkareshwar Jyotirlinga online or at the counter. Plan your boat ride to the sacred island for a unique divine experience.",
        keywords: "Omkareshwar Abhishek Booking, Omkareshwar Puja Online, Shiva Jyotirlinga Boat Ride, Omkareshwar Darshan Guide"
    },
    "kalighat": {
        description: "Visit Kalighat Kali Temple, a powerful Shakti Peeth. Check best times for darshan and Puja offerings to avoid crowds and have a fulfilling spiritual experience.",
        keywords: "Kalighat Temple Darshan Timings, Kalighat Puja Offering, Kolkata Shakti Peeth Visit, Kalighat VIP Entry"
    },
    "banke bihari": {
        description: "Plan your Banke Bihari Darshan in Vrindavan. Check registration guidelines for peak days and experience the unique 'Phool Bangla' darshan. Arrive early.",
        keywords: "Banke Bihari Darshan Registration, Vrindavan Temple Timings, Banke Bihari Online Slot, Phool Bangla Darshan"
    },
    "jagannath": {
        description: "Plan your Jagannath Puri Darshan. Check the daily ritual timings (Niti) and queue system for a smooth visit to the Lord of the Universe. Avoid peak hours for better darshan.",
        keywords: "Jagannath Puri Darshan Timings, Puri Temple Queue System, Jagannath Temple Niti, Puri Dham Visit Guide"
    },
    "badrinath": {
        description: "Register for Badrinath Temple Darshan as part of your Chardham Yatra. Use the token system if available for efficient queue management at this Himalayan shrine.",
        keywords: "Badrinath Yatra Registration, Badrinath Temple Token, Chardham Yatra Darshan, Badrinath Visiting Slots"
    }
};

// 3. Prasadam Specific SEO Data Map
const prasadamSeoDataMap = {
    "ram mandir": {
        description: "Order authentic Ram Mandir Ayodhya Prasad online. Bring divine blessings of Shri Ram to your home with our sacred offering delivery service. Jai Shri Ram!",
        keywords: "Ram Mandir Prasam online delivery, Ayodhya Prasad booking, Ram Lalla Prasad, Ayodhya Mandir offerings, Buy Ram Mandir Prasad"
    },
    "tirupati": {
        description: "Book authentic Tirupati Balaji Laddu Prasadam online. Reserve your sacred Tirumala Laddus for collection or distribution. Experience the divine taste of Lord Venkateswara's blessing.",
        keywords: "Tirupati Laddu online booking, Tirumala Prasadam, Balaji Laddu price, TTD Laddu order, Authentic Tirupati Laddu"
    },
    "mahakaleshwar": {
        description: "Order Mahakaleshwar Ujjain Prasad online. Get sacred Bhasma, Dry Sweets, and divine offerings from the Mahakal Jyotirlinga delivered to your doorstep.",
        keywords: "Mahakaleshwar Prasad online, Ujjain Mahakal Laddu, Bhasma Aarti Prasad, Buy Mahakal Prasad, Online Temple Offerings Ujjain"
    },
    "kashi": {
        description: "Order Kashi Vishwanath Temple Prasad online. Receive the sacred blessing of Lord Shiva (Baba Vishwanath) with authentic Varanasi Prasad delivered to your home.",
        keywords: "Kashi Vishwanath Prasad booking, Varanasi Temple Prasad online, Buy Kashi Laddu, Baba Vishwanath Offerings, Shiv Prasad delivery"
    },
    "vaishno devi": {
        description: "Get Mata Vaishno Devi Prasad delivered to your home. Authentic Panchmeva, Chunri, and divine offerings from the Holy Shrine in Katra. Jai Mata Di!",
        keywords: "Vaishno Devi Prasad home delivery, Mata Vaishno Devi Prasad online, Buy Vaishno Devi Chunri, Katra Prasadam, Maa Vaishno Devi offerings"
    },
    "jagannath": {
        description: "Order authentic Jagannath Puri Khaja Mahaprasad online. Savor the sacred 'Sukhila Bhoga' from the Lord of the Universe, delivered fresh from Puri Dham.",
        keywords: "Jagannath Puri Khaja online, Mahaprasad home delivery, Buy Puri Khaja, Jagannath Temple Sweets, Odia Khaja Online"
    }
};

// 4. Chadhava Specific SEO Data Map
const chadhavaSeoDataMap = {
    "deep daan": {
        description: "Offer sacred Deep Daan at Ram Mandir Ayodhya. Light a lamp in Lord Rama's birthplace for divine blessings, prosperity, and peace. Connect with the holy vibrations of Ayodhya from anywhere.",
        keywords: "Ram Mandir Ayodhya Deep Daan, Online Deep Daan offering, Ayodhya lamp offering, Ram Janmabhoomi offerings, Light a diya Ayodhya"
    },
    "bel patra": {
        description: "Offer sacred Bel Patra to Lord Shiva at Kashi Vishwanath Temple, Varanasi. Experience the divine grace of Baba Vishwanath by performing this powerful offering online.",
        keywords: "Kashi Vishwanath Bel Patra offering, Online Bel Patra Chadhava, Shiva Puja Varanasi, Kashi Temple offerings, Bel Patra service"
    },
    "peeli poshak": {
        description: "Adorn Banke Bihari Ji with a beautiful yellow Peeli Poshak. Offer this sacred vestment to Lord Krishna in Vrindavan for marital happiness and divine love.",
        keywords: "Banke Bihari Peeli Poshak offering, Krishna Poshak Vrindavan, Online Chadhava Vrindavan, Banke Bihari dress offering, Yellow cloth offering Krishna"
    },
    "mahakaleshwar bhasma": {
        description: "Book Mahakaleshwar Bhasma Chadhava online. Participate in the sacred Bhasma ritual at Ujjain's Mahakal Jyotirlinga to appease Lord Shiva and seek longevity and protection.",
        keywords: "Mahakaleshwar Bhasma Chadhava booking, Ujjain Bhasma offering online, Mahakal Ash ritual, Shiva Bhasma service, Ujjain temple offerings"
    },
    "chhappan bhog": {
        description: "Offer the grand Chhappan Bhog to Lord Jagannath in Puri. Dedicate this majestic feast of 56 dishes to the Lord of the Universe for abundance and divine grace.",
        keywords: "Jagannath Puri Chhappan Bhog online, 56 Bhog offering Puri, Mahaprasad Seva Jagannath, Online Chhappan Bhog booking, Puri Temple food offering"
    },
    "nishan yatra": {
        description: "Participate in the Khatu Shyam Ji Nishan Yatra offering. Dedicate a sacred flag to Baba Shyam to fulfill your wishes and seek his eternal protection.",
        keywords: "Khatu Shyam Nishan Yatra online, Baba Shyam flag offering, Khatu Shyam online service, Nishan Chadhava, Shyam Baba blessings"
    },
    "kundali grah shanti": {
        description: "Perform Kundali Grah Shanti Puja at Shani Shingnapur. Appease Shani Dev and other planets to remove obstacles and doshas from your horoscope.",
        keywords: "Kundali Grah Shanti Puja Shani Shingnapur, Shani Dosh Nivaran online, Navgrah Puja Shani Shingnapur, Astrology remedy puja, Grah Shanti offering"
    },
    "shiv mantra jaap": {
        description: "Book Shiv Mantra Jaap at Pashupatinath Temple. continuous chanting of 'Om Namah Shivaya' for inner peace, health, and spiritual upliftment at this sacred Shiva shrine.",
        keywords: "Shiv Mantra Jaap Pashupatinath, Online Mantra Chanting service, Pashupatinath Puja booking, Om Namah Shivaya Jaap, Shiva temple offerings"
    },
    "maghi purnima snan": {
        description: "Offer the merits of Maghi Purnima Snan at Triveni Sangam, Prayagraj. Perform this sacred yearly ritual online for salvation and purification of sins.",
        keywords: "Maghi Purnima Snan Triveni Sangam, Online Purnima offering Prayagraj, Ganga Snan proxy, Magh Mela offering, Sangam Snan blessings"
    },
    "jyotirlinga chadhava": {
        description: "Offer sacred Chadhava at Omkareshwar and Trimbakeshwar Jyotirlingas. Seek the dual blessings of Lord Shiva from these powerful pilgrimage sites.",
        keywords: "Omkareshwar Trimbakeshwar Chadhava, Jyotirlinga offering online, Shiva Puja Madhya Pradesh Maharashtra, Online Jyotirlinga service"
    },
    "mangalnath mahadev": {
        description: "Perform Bhat Puja at Mangalnath Mahadev, Ujjain. Offer rice to the Shivling to mitigate Mangal Dosh and ensure a happy marital life.",
        keywords: "Mangalnath Mahadev Bhat Puja, Mangal Dosh Nivaran Ujjain, Bhat Chadhava online, Ujjain Mangal Puja, Online Bhat Puja booking"
    },
    "rudraksha": {
        description: "Offer and receive blessings of a sacred Rudraksha from Pashupatinath Temple. Get an energized bead for protection, health, and spiritual growth.",
        keywords: "Pashupatinath Rudraksha offering, Online Rudraksha Puja, Buy Pashupatinath Rudraksha, Sacred Shiva Bead, Nepal Rudraksha service"
    },
    "brahmin panda": {
        description: "Book authentic Brahmin-Panda Seva online. Perform ancestral rituals, Pitru Shanti, and Dosha Nivaran with experienced Vedic priests for family well-being.",
        keywords: "Brahmin Panda Seva online, Online Panda booking, Pitru Shanti Puja, Ancestral blessings offering, Vedic priest service"
    },
    "triple devi": {
        description: "Invoke the blessings of the Triple Devi – Saraswati, Lakshmi, and Parvati. Perform this powerful online puja for knowledge, wealth, and strength.",
        keywords: "Triple Devi Blessings online, Tridevi Puja, Saraswati Lakshmi Parvati offering, Online Devi worship, Shakti blessings"
    },
    "maha shivratri": {
        description: "Participate in Maha Shivratri Seva online. Offer special Rudrabhishekam and prayers to Lord Shiva during this auspicious festival for divine grace and liberation.",
        keywords: "Maha Shivratri Seva online, Online Shivratri Puja, Rudrabhishekam booking, Lord Shiva festival offering, Virtual Shivratri rituals"
    }
};

// Helper Functions
const getSeoData = (name, location) => {
    const nameLower = name.toLowerCase();
    for (const [key, data] of Object.entries(seoDataMap)) {
        if (nameLower.includes(key)) {
            return data;
        }
    }
    // Fallback
    return {
        description: `Book online darshan and puja for ${name} at ${location}. Experience divine blessings and plan your pilgrimage with Namandarshan.`,
        keywords: `${name} Darshan, ${name} Booking, ${location} Temple, Online Puja ${name}, Temple Darshan India`
    };
};

const getDarshanSeoData = (name, location) => {
    const nameLower = name.toLowerCase();
    for (const [key, data] of Object.entries(darshanSeoDataMap)) {
        if (nameLower.includes(key)) {
            return data;
        }
    }
    // Fallback if not found in specific map, try generic map
    for (const [key, data] of Object.entries(seoDataMap)) {
        if (nameLower.includes(key)) {
            return data;
        }
    }
    // Final Fallback
    return {
        description: `Book online darshan for ${name} at ${location}. Check availability, timings, and ticket prices for a seamless spiritual experience.`,
        keywords: `${name} Darshan Booking, Online Darshan ${name}, ${location} Temple Tickets, Darshan Slots`
    };
};

const getPrasadamSeoData = (title, templeName) => {
    const titleLower = title.toLowerCase();
    const templeLower = templeName ? templeName.toLowerCase() : "";

    for (const [key, data] of Object.entries(prasadamSeoDataMap)) {
        if (titleLower.includes(key) || templeLower.includes(key)) {
            return data;
        }
    }
    // Fallback
    return {
        description: `Order authentic ${title} online. Receive divine blessings with this sacred offering delivered to your doorstep. Perfect for devotees.`,
        keywords: `${title} online, Buy ${title}, Temple Prasad Delivery, Divine Offerings, ${templeName} Prasad`
    };
};

const getChadhavaSeoData = (name, templeName) => {
    const nameLower = name.toLowerCase();

    // Check specific map first
    for (const [key, data] of Object.entries(chadhavaSeoDataMap)) {
        if (nameLower.includes(key)) {
            return data;
        }
    }

    // Fallback: Use generic SEO Map if applicable, or generic fallback
    for (const [key, data] of Object.entries(seoDataMap)) {
        if (nameLower.includes(key) || (templeName && templeName.toLowerCase().includes(key))) {
            return {
                description: `Book online ${name} offering at ${templeName}. Experience the divine blessings with our seamless spiritual services.`,
                keywords: `${name} online, ${templeName} offering, Online Chadhava booking, Hindu temple rituals`
            };
        }
    }

    return {
        description: `Book online ${name} offering at ${templeName}. Sanctify your life with this divine ritual performed by experienced priests.`,
        keywords: `${name} booking, Online Puja ${templeName}, Chadhava Seva, Religious offerings India`
    };
};

// Main Execution
const updateSeoDataManual = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to DB");

        // Update Temples
        const temples = await Temple.find({});
        console.log(`Found ${temples.length} temples`);
        for (const temple of temples) {
            const { description, keywords } = getSeoData(temple.name, temple.location);
            await Temple.updateOne({ _id: temple._id }, {
                $set: {
                    seoDescription: description,
                    seoKeywords: keywords
                }
            });
            console.log(`Updated Temple: ${temple.name}`);
        }

        // Update Darshans
        const darshans = await Darshan.find({});
        console.log(`Found ${darshans.length} darshans`);
        for (const darshan of darshans) {
            const { description, keywords } = getDarshanSeoData(darshan.name, darshan.location);
            await Darshan.updateOne({ _id: darshan._id }, {
                $set: {
                    seoDescription: description,
                    seoKeywords: keywords
                }
            });
            console.log(`Updated Darshan: ${darshan.name}`);
        }

        // Update Prasadams
        const prasadams = await Prasadam.find({});
        console.log(`Found ${prasadams.length} prasadams`);
        for (const prasadam of prasadams) {
            const { description, keywords } = getPrasadamSeoData(prasadam.title, prasadam.templeName);
            await Prasadam.updateOne({ _id: prasadam._id }, {
                $set: {
                    seoDescription: description,
                    seoKeywords: keywords
                }
            });
            console.log(`Updated Prasadam: ${prasadam.title}`);
        }

        // Update Chadhavas
        const chadhavas = await Chadhava.find({});
        console.log(`Found ${chadhavas.length} chadhavas`);
        for (const chadhava of chadhavas) {
            const { description, keywords } = getChadhavaSeoData(chadhava.name, chadhava.templeName);
            await Chadhava.updateOne({ _id: chadhava._id }, {
                $set: {
                    seoDescription: description,
                    seoKeywords: keywords
                }
            });
            console.log(`Updated Chadhava: ${chadhava.name}`);
        }

        console.log("Manual SEO Update Complete");
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

updateSeoDataManual();
