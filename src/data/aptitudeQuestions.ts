
export interface Question {
    id: number;
    question: string;
    options: string[];
    correct: number;
}

export const beginnerQuestions: Question[] = [
    {
        id: 1,
        question: "What comes next in the series? 2, 6, 12, 20, ?",
        options: ["28", "30", "32", "36"],
        correct: 1
    },
    {
        id: 2,
        question: "Find the odd one out.",
        options: ["Dog", "Cat", "Tiger", "Cow"],
        correct: 3
    },
    {
        id: 3,
        question: "If ALL BLOOMS are FLOWERS and some FLOWERS are ROSES, which is true?",
        options: [
            "All roses are blooms",
            "All flowers are roses",
            "Some flowers are blooms",
            "No roses are blooms"
        ],
        correct: 2
    },
    {
        id: 4,
        question: "5 × 8 = 40, 6 × 9 = 54, 7 × 10 = ?",
        options: ["60", "68", "70", "72"],
        correct: 3
    },
    {
        id: 5,
        question: "Find the missing number: 3, 9, 27, ?",
        options: ["54", "81", "72", "90"],
        correct: 1
    },
    {
        id: 6,
        question: "Which number is divisible by 3?",
        options: ["421", "312", "407", "514"],
        correct: 1
    },
    {
        id: 7,
        question: "If 1 = 3, 2 = 6, 3 = 9 then 4 = ?",
        options: ["10", "11", "12", "13"],
        correct: 2
    },
    {
        id: 8,
        question: "Find the odd one out.",
        options: ["121", "144", "169", "182"],
        correct: 3
    },
    {
        id: 9,
        question: "If CAT = 3120, then DOG = ?",
        options: ["4157", "4156", "4167", "3147"],
        correct: 1
    },
    {
        id: 10,
        question: "A clock shows 3:15. What is the angle between the hands?",
        options: ["7.5°", "15°", "30°", "37.5°"],
        correct: 0
    },
    {
        id: 11,
        question: "What comes next? A, C, F, J, ?",
        options: ["M", "N", "O", "P"],
        correct: 2
    },
    {
        id: 12,
        question: "12 is to 144 as 15 is to ?",
        options: ["215", "225", "240", "250"],
        correct: 1
    },
    {
        id: 13,
        question: "Which is different from others?",
        options: ["Pen", "Pencil", "Eraser", "Paper"],
        correct: 3
    },
    {
        id: 14,
        question: "Find the next number: 1, 4, 9, 16, ?",
        options: ["20", "24", "25", "36"],
        correct: 2
    },
    {
        id: 15,
        question: "If SOUTH has 5 letters, then NORTH has?",
        options: ["4", "5", "6", "7"],
        correct: 1
    },
    {
        id: 16,
        question: "Which number is prime?",
        options: ["21", "29", "39", "51"],
        correct: 1
    },
    {
        id: 17,
        question: "8 workers do a job in 10 days. 4 workers will take?",
        options: ["5", "10", "15", "20"],
        correct: 3
    },
    {
        id: 18,
        question: "Find the missing letter: A, E, I, M, ?",
        options: ["O", "Q", "R", "S"],
        correct: 1
    },
    {
        id: 19,
        question: "Which word cannot be formed from 'EDUCATION'?",
        options: ["DANCE", "NOTE", "DATE", "COIN"],
        correct: 0
    },
    {
        id: 20,
        question: "If today is Monday, after 17 days it will be?",
        options: ["Tuesday", "Wednesday", "Thursday", "Friday"],
        correct: 2
    },
    {
        id: 21,
        question: "Find the odd pair.",
        options: ["2-4", "3-9", "4-16", "5-20"],
        correct: 3
    },
    {
        id: 22,
        question: "Complete the series: 7, 14, 28, ?",
        options: ["42", "49", "56", "64"],
        correct: 2
    },
    {
        id: 23,
        question: "If A = 1 and Z = 26, then M = ?",
        options: ["12", "13", "14", "15"],
        correct: 1
    },
    {
        id: 24,
        question: "20% of 150 is?",
        options: ["20", "25", "30", "35"],
        correct: 2
    },
    {
        id: 25,
        question: "Find the next number: 2, 3, 5, 8, 13, ?",
        options: ["18", "20", "21", "22"],
        correct: 2
    },
    {
        id: 26,
        question: "Which is not a metal?",
        options: ["Iron", "Gold", "Silver", "Sulphur"],
        correct: 3
    },
    {
        id: 27,
        question: "A is taller than B but shorter than C. Who is tallest?",
        options: ["A", "B", "C", "Cannot say"],
        correct: 2
    },
    {
        id: 28,
        question: "What comes next? Z, X, V, T, ?",
        options: ["Q", "R", "S", "P"],
        correct: 2
    },
    {
        id: 29,
        question: "Which number is smallest?",
        options: ["0.25", "1/2", "0.75", "2/3"],
        correct: 0
    },
    {
        id: 30,
        question: "Find the odd one.",
        options: ["Apple", "Mango", "Banana", "Carrot"],
        correct: 3
    },
    {
        id: 31,
        question: "Which year is a leap year?",
        options: ["1900", "2001", "2000", "2100"],
        correct: 2
    },
    {
        id: 32,
        question: "What is 15²?",
        options: ["205", "210", "215", "225"],
        correct: 3
    },
    {
        id: 33,
        question: "Find the missing number: 4, 16, 36, ?",
        options: ["64", "72", "81", "100"],
        correct: 0
    },
    {
        id: 34,
        question: "If x = 3 and y = 4, find √(x² + y²).",
        options: ["5", "6", "7", "8"],
        correct: 0
    },
    {
        id: 35,
        question: "Which day comes before Friday?",
        options: ["Sunday", "Thursday", "Wednesday", "Monday"],
        correct: 1
    },
    {
        id: 36,
        question: "Which one is a cube?",
        options: ["16", "25", "27", "36"],
        correct: 2
    },
    {
        id: 37,
        question: "Find next letter: B, D, G, K, ?",
        options: ["M", "N", "O", "P"],
        correct: 1
    },
    {
        id: 38,
        question: "Which is heavier?",
        options: ["1kg cotton", "1kg iron", "Both same", "Cannot say"],
        correct: 2
    },
    {
        id: 39,
        question: "Find the odd number.",
        options: ["11", "13", "15", "17"],
        correct: 2
    },
    {
        id: 40,
        question: "What is the average of 10 and 20?",
        options: ["12", "15", "18", "20"],
        correct: 1
    },
    {
        id: 41,
        question: "If 5x = 25, find x.",
        options: ["4", "5", "6", "7"],
        correct: 1
    },
    {
        id: 42,
        question: "Which is not a prime number?",
        options: ["2", "3", "5", "9"],
        correct: 3
    },
    {
        id: 43,
        question: "Find the next number: 6, 18, 54, ?",
        options: ["108", "162", "216", "324"],
        correct: 1
    },
    {
        id: 44,
        question: "What comes next? 1, 1, 2, 3, 5, ?",
        options: ["6", "7", "8", "9"],
        correct: 2
    },
    {
        id: 45,
        question: "Which shape has no corners?",
        options: ["Square", "Triangle", "Circle", "Rectangle"],
        correct: 2
    },
    {
        id: 46,
        question: "Which fraction is largest?",
        options: ["3/5", "4/7", "5/8", "7/10"],
        correct: 3
    },
    {
        id: 47,
        question: "What comes next? 100, 90, 80, ?",
        options: ["60", "65", "70", "75"],
        correct: 2
    },
    {
        id: 48,
        question: "If TEN = 10, then TWENTY = ?",
        options: ["20", "30", "15", "25"],
        correct: 0
    },
    {
        id: 49,
        question: "Which is a natural number?",
        options: ["-1", "0", "1", "-5"],
        correct: 2
    },
    {
        id: 50,
        question: "Find the next number: 5, 10, 20, 40, ?",
        options: ["60", "70", "80", "100"],
        correct: 2
    }
];

// export const moderateQuestions: Question[] = beginnerQuestions.map((q, i) => ({
//     ...q,
//     id: 50 + i + 1,
//     // question: `(Moderate) ${q.question}`,
// }));
export interface Question {
    id: number;
    question: string;
    options: string[];
    correct: number;
}

export const moderateQuestions: Question[] = [
    {
        id: 51,
        question: "Person A can complete a piece of work in 12 hours. Person B can complete the same work in 15 hours. How much time will they take to finish the work if they work together?",
        options: ["5 hours", "6 hours", "20/3 hours (≈ 6.67 hours)", "8 hours"],
        correct: 2
    },
    {
        id: 52,
        question: "A and B together can finish a job in 12 days. B alone can finish the same job in 30 days. How many days would it take for A to finish the work alone?",
        options: ["18 days", "20 days", "24 days", "30 days"],
        correct: 1
    },
    {
        id: 53,
        question: "A and B work together for 18 days. B and C work together for 24 days. C and A work together for 36 days. 1. How many days will A, B, and C take together? 2. How many days will A alone take?",
        options: ["12 days, 36 days", "16 days, 24 days", "16 days, 48 days", "18 days, 54 days"],
        correct: 2
    },
    {
        id: 54,
        question: "A and B can do a piece of work in 45 days and 40 days respectively. They start together, but A leaves after some days. B finishes the remaining work in 23 days. After how many days did A leave?",
        options: ["6 days", "9 days", "12 days", "15 days"],
        correct: 1
    },
    {
        id: 55,
        question: "4 men or 6 boys can finish a piece of work in 20 days. In how many days can 6 men and 11 boys finish the work?",
        options: ["4 days", "6 days", "8 days", "10 days"],
        correct: 1
    },
    {
        id: 56,
        question: "A can do a piece of work in 10 days, and B can do the same work in 15 days. If they work together, in how many days will they finish the work?",
        options: ["5 days", "6 days", "8 days", "9 days"],
        correct: 1
    },
    {
        id: 57,
        question: "A and B together can complete a task in 8 days. If A alone can do it in 12 days, how many days will B take to complete the task alone?",
        options: ["16 days", "20 days", "24 days", "30 days"],
        correct: 2
    },
    {
        id: 58,
        question: "A, B, and C can complete a work in 12, 15, and 20 days respectively. If they work together, how long will it take to finish the work?",
        options: ["5 days", "7 days", "10 days", "4 days"],
        correct: 3
    },
    {
        id: 59,
        question: "A is twice as efficient as B. If they take 14 days to finish a task together, how many days will A take to finish it alone?",
        options: ["21 days", "28 days", "18 days", "24 days"],
        correct: 0
    },
    {
        id: 60,
        question: "A can do a work in 18 days and B can do the same work in 36 days. If they work together, how many days will they take to complete the work?",
        options: ["9 days", "10 days", "12 days", "15 days"],
        correct: 2
    },
    {
        id: 61,
        question: "If Roger can do a piece of work in 8 days and Antony can do the same work in 5 days, in how many days will both of them complete the work together?",
        options: ["5 days", "4 days", "40/13 days", "3 days"],
        correct: 2
    },
    {
        id: 62,
        question: "To complete a piece of work, A takes 50% more time than B. If together they take 18 days to complete the work, how much time will B take to do the work alone?",
        options: ["24 days", "30 days", "36 days", "18 days"],
        correct: 1
    },
    {
        id: 63,
        question: "A takes 3 days to complete a work while B takes 2 days. Both of them finish the work together and earn Rs. 150. What is A's share of the money? (Hint: Money is divided in the ratio of work done per day)",
        options: ["Rs 70", "Rs 30", "Rs 60", "Rs 75"],
        correct: 2
    },
    {
        id: 64,
        question: "4 men can check some exam papers in 8 days by working 5 hours daily. How many hours per day will 2 men take in 20 days to check double the number of exam papers?",
        options: ["6 hours", "8 hours", "10 hours", "12 hours"],
        correct: 1
    },
    {
        id: 65,
        question: "A man cycles from city A to city B at 18 km/hr and returns from B to A at 12 km/hr. Find his average speed over the whole journey.",
        options: ["12 km/hr", "15 km/hr", "14.4 km/hr", "16 km/hr"],
        correct: 2
    },
    {
        id: 66,
        question: "John is faster than Peter. John and Peter each walk 24 km. The sum of their speeds is 7 km/hr and the sum of time taken by them is 14 hours. Find John's speed.",
        options: ["4 km/hr", "5 km/hr", "3 km/hr", "7 km/hr"],
        correct: 0
    },
    {
        id: 67,
        question: "A student walks from his house at 2.5 km/hr and reaches his school 6 minutes late. The next day, he increases his speed by 1 km/hr and reaches 6 minutes early. How far is the school from his house?",
        options: ["1.25 km", "1.75 km", "2 km", "2.5 km"],
        correct: 1
    },
    {
        id: 68,
        question: "(Moderate) One day, Ramesh started 30 minutes late from home and, driving at 25% slower than his usual speed, reached the market 50 minutes late. How much time (in minutes) does Ramesh usually take to reach the market?",
        options: ["20", "40", "60", "80"],
        correct: 2
    },
    {
        id: 69,
        question: "(Moderate) A thief is spotted by a policeman from a distance of 100 m. The thief runs at 8 km/hr and the policeman runs at 10 km/hr. How far will the thief run before being caught?",
        options: ["200 m", "300 m", "400 m", "500 m"],
        correct: 2
    },
    {
        id: 70,
        question: "(Moderate) What does the ratio A:B = C:D mean?",
        options: ["A x B = C x D", "A/B = C/D", "A + B = C + D", "A - B = C - D"],
        correct: 1
    },
    {
        id: 71,
        question: "(Moderate) If A: B is given, how can we find the ratio C: A when A : B = C: D?",
        options: ["Take reciprocals of all terms", "Multiply all terms by A", "Rearrange the proportional terms using cross-multiplication", "Add all the terms together"],
        correct: 2
    },
    {
        id: 72,
        question: "(Moderate) When two fractions have different denominators, how do we equate the values of B to compare ratios?",
        options: ["Subtract the denominators", "Divide numerators directly", "Make denominators equal using LCM", "Ignore denominators"],
        correct: 2
    },
    {
        id: 73,
        question: "(Moderate) How do we simplify ratios when A, B, or C are given in fractional form?",
        options: ["Add all fractions", "Convert fractions into decimals", "Multiply all terms by the LCM of denominators", "Cancel numerators only"],
        correct: 2
    },
    {
        id: 74,
        question: "(Moderate) Why is LCM used to remove denominators from ratios expressed as fractions?",
        options: ["To increase the ratio values", "To convert ratios into percentages", "To eliminate fractions and make the ratio whole numbers", "To find the highest value"],
        correct: 2
    },
    {
        id: 75,
        question: "Rs. 420 is divided among A, B, and C in a given ratio. What is the correct method to find individual shares?",
        options: ["Divide 420 by the highest ratio", "Divide 420 equally", "Find total parts, then multiply each ratio by (420 / total parts)", "Subtract ratios from 420"],
        correct: 2
    },
    {
        id: 76,
        question: "Given the ratio of boys to girls and the percentage of scholarship holders, what should be found first?",
        options: ["Total number of girls", "Percentage of boys", "Actual number of boys and girls using the ratio", "Difference between boys and girls"],
        correct: 2
    },
    {
        id: 77,
        question: "How do we calculate the number of students without scholarships?",
        options: ["Add scholarship percentages", "Multiply total students by 100", "Subtract scholarship holders from total students", "Divide scholarship holders by total students"],
        correct: 2
    },
    {
        id: 78,
        question: "Two alloys A and B contain gold and copper in different ratios. How do we find the ratio in a new alloy formed by mixing them?",
        options: ["Add the ratios directly", "Take average of ratios", "Convert ratios into quantities, then recombine", "Multiply both ratios"],
        correct: 2
    },
    {
        id: 79,
        question: "If equal quantities of two alloys are mixed, how is the final gold-to-copper ratio found?",
        options: ["Use the higher ratio only", "Add gold ratios and copper ratios separately", "Take weighted average based on equal quantities", "Divide one ratio by the other"],
        correct: 1
    },
    {
        id: 80,
        question: "If the number of employees decreases and wages increase, how is the change in salary bill calculated?",
        options: ["Add employee ratio and wage ratio", "Subtract wage ratio from employee ratio", "Multiply employee ratio with wage ratio", "Divide both ratios"],
        correct: 2
    },
    {
        id: 81,
        question: "Employees change from 9x to 8x and wages from 14x to 15x. How do we find the new salary bill ratio?",
        options: ["9x + 14x", "8x - 15x", "(8 x 15) : (9 x 14)", "15:14"],
        correct: 2
    },
    {
        id: 82,
        question: "In word problems involving mixtures or alloys, what is the most important first step?",
        options: ["Convert ratios into percentages", "Guess the answer", "Identify components and their ratios clearly", "Use trial and error"],
        correct: 2
    },
    {
        id: 83,
        question: "What is the most effective way to solve ratio-based problems?",
        options: ["Memorizing answers", "Using shortcuts only", "Applying ratio, proportion, and LCM concepts step-by-step", "Converting everything to decimals"],
        correct: 2
    },
    {
        id: 84,
        question: "If you have doubts while solving ratio and proportion problems, what should you do?",
        options: ["Skip the question", "Guess the answer", "Revisit basic concepts and practice similar problems", "Change the ratio values"],
        correct: 2
    },
    {
        id: 85,
        question: "In a certain code language, the word FISH is written as SMLI. Using the same coding pattern, how will the word CAR be written?",
        options: ["DZS", "XZI", "DBQ", "EBU"],
        correct: 1
    },
    {
        id: 86,
        question: "In a certain code language, MISTIFY is written as SNJDTUGJ. How will CLOUD be written in the same code?",
        options: ["DMPVE", "DMPUF", "BMPVE", "EMQVF"],
        correct: 0
    },
    {
        id: 87,
        question: "In a certain code, the word TRAINING is coded by shifting the first letter one step forward, the second letter one step backward, the third letter one step forward, and so on. How will the word COMPUTER be coded?",
        options: ["DNLQVTFS", "DNLQUTFS", "BNLPVTFS", "DNMQUTER"],
        correct: 0
    },
    {
        id: 88,
        question: "In a certain code language, EXAM is written as AXEM. How will TEST be written in the same code?",
        options: ["TSET", "ETTS", "STTE", "TETS"],
        correct: 0
    },
    {
        id: 89,
        question: "In a certain code language, the word MOTHER is written as MTR. How will FATHER be written in the same code?",
        options: ["FHR", "FTR", "FTH", "FAR"],
        correct: 1
    },
    {
        id: 90,
        question: "In a certain code language, letters are coded by skipping 1 letter for the first letter, 2 letters for the second letter, and 3 letters for the third letter. If ACE is coded as BDF, how will DOG be coded?",
        options: ["EIM", "EHL", "FJM", "EJM"],
        correct: 0
    },
    {
        id: 91,
        question: "Letters are assigned numerical values as A = 1, B = 2, …, Z = 26. If Z = 52 and JAD = 48, what will be the code for BAD?",
        options: ["12", "14", "16", "18"],
        correct: 2
    },
    {
        id: 92,
        question: "In a certain code language: ILB means ROSES ARE BLUE; MBK means VIOLETS ARE RED. What is the code for ARE?",
        options: ["I", "B", "L", "K"],
        correct: 1
    },
    {
        id: 93,
        question: "In a certain code language: 'Sky is blue' is ta na pa; 'Grass is green' is ka na la; 'Sky looks beautiful' is ta sa da. What is the code for 'is'?",
        options: ["ta", "na", "pa", "la"],
        correct: 1
    },
    {
        id: 94,
        question: "In a certain code: 134 means YOU ARE WELL; 356 means THEY ARE HERE. What does the number 4 represent?",
        options: ["YOU", "ARE", "WELL", "HERE"],
        correct: 2
    },
    {
        id: 95,
        question: "In a certain code language: CAT is DBU; DOG is EPH. How will RAT be written?",
        options: ["SBV", "SBU", "QZS", "Cannot be determined"],
        correct: 3
    },

    // --- NUMBER SERIES (WRONG / NEXT) ---
    {
        id: 96,
        question: "Which number in the following series is incorrect? 2, 6, 12, 20, 30, 44",
        options: ["12", "20", "30", "44"],
        correct: 3
    },
    {
        id: 97,
        question: "One number in the following series is wrong. What should be the correct number in its place? 3, 7, 15, 31, 63, 127",
        options: ["29", "30", "31", "32"],
        correct: 2
    },
    {
        id: 98,
        question: "Identify the number that does not follow the pattern in the given series: 1, 4, 9, 16, 26, 36",
        options: ["9", "16", "26", "36"],
        correct: 2
    },
    {
        id: 99,
        question: "What is the next number in the following series? 5, 11, 23, 47, ?",
        options: ["94", "95", "96", "97"],
        correct: 3
    },
    {
        id: 100,
        question: "How can the correctness of a suspected wrong number in a series best be confirmed?",
        options: ["By checking common differences", "By checking ratios between terms", "By identifying the pattern and re-applying it", "By eliminating options randomly"],
        correct: 2
    },
    {
        id: 101,
        question: "What pattern or rule does the following series follow? 2, 4, 8, 16, 32",
        options: ["Addition of 2", "Multiplication by 2", "Addition of powers of 2", "Multiplication by increasing numbers"],
        correct: 1
    },
    {
        id: 102,
        question: "Is the following series increasing by addition, multiplication, or both? 3, 6, 18, 72",
        options: ["Addition only", "Multiplication only", "Addition and multiplication alternately", "No fixed pattern"],
        correct: 1
    },
    {
        id: 103,
        question: "Can the following series be explained by squaring or doubling? 1, 4, 16, 64",
        options: ["Squaring", "Doubling", "Cubing", "Adding squares"],
        correct: 1
    },
    {
        id: 104,
        question: "How does the difference between numbers change in the series? 2, 5, 10, 17, 26",
        options: ["Constant difference", "Increasing by 1", "Increasing by 2", "Decreasing by 1"],
        correct: 2
    },
    {
        id: 105,
        question: "Are prime numbers involved in the following series? 2, 3, 5, 7, 11, 13",
        options: ["Yes, only prime numbers", "Yes, prime and composite", "Only even numbers", "No clear pattern"],
        correct: 0
    },
    {
        id: 106,
        question: "If two series are interwoven, what are the individual patterns in: 1, 4, 3, 8, 5, 12, 7, 16?",
        options: ["+2 and ×2", "Odd numbers and multiples of 4", "Prime numbers and squares", "Fibonacci and multiples of 2"],
        correct: 1
    },
    {
        id: 107,
        question: "How can the next number be identified when the series alternates: 4, 9, 7, 14, 12, ?",
        options: ["18", "21", "24", "28"],
        correct: 1
    },
    {
        id: 108,
        question: "What is the role of squares or cubes in the series: 1, 8, 9, 64, 25, 216?",
        options: ["Squares only", "Cubes only", "Alternating squares and cubes", "Random powers"],
        correct: 2
    },
    {
        id: 109,
        question: "Which approach helps best to understand: 2, 6, 3, 9, 4, 12?",
        options: ["Check for common difference", "Check for ratios", "Break into two smaller series", "Ignore alternate terms"],
        correct: 2
    },
    {
        id: 110,
        question: "How should the following series be handled to find the next term? 10, 7, 14, 11, 18, ?",
        options: ["13", "15", "21", "25"],
        correct: 1
    },
    {
        id: 111,
        question: "Which trick is most effective for solving complex number series quickly?",
        options: ["Guessing the next term", "Checking only differences", "Identifying alternating patterns", "Memorizing common series"],
        correct: 2
    },
    {
        id: 112,
        question: "If none of the options fit the apparent pattern, what could be the reason?",
        options: ["Calculation error", "Question is ambiguous or incorrect", "Pattern is too complex", "Series has no answer"],
        correct: 1
    },
    {
        id: 113,
        question: "Which pattern is used in the following series? 1, 10, 35, 84",
        options: ["Squares of even numbers", "Squares of odd numbers", "Multiplication by consecutive odd numbers", "Addition of prime numbers"],
        correct: 2
    },
    {
        id: 114,
        question: "How can you identify a series using multiplication by 2 or 3 combined with addition? 3, 7, 21, 43, ?",
        options: ["85", "87", "89", "91"],
        correct: 3
    },
    {
        id: 115,
        question: "How should you approach a series where the difference doubles each time? 1, 2, 4, 8, 16",
        options: ["Check squares", "Check ratios", "Check differences", "Check prime gaps"],
        correct: 1
    },
    {
        id: 116,
        question: "What kind of series involves alternating addition and multiplication? 2, 4, 5, 10, 11, 22",
        options: ["Arithmetic", "Geometric", "Mixed-operation", "Fibonacci"],
        correct: 2
    },
    {
        id: 117,
        question: "How do you predict the next number when multiple operations are mixed? 5, 6, 12, 13, 26, ?",
        options: ["27", "28", "39", "52"],
        correct: 0
    },
    {
        id: 118,
        question: "Which is a common mistake while identifying number series patterns?",
        options: ["Checking differences", "Ignoring alternate terms", "Verifying with all terms", "Eliminating wrong options"],
        correct: 1
    },
    {
        id: 119,
        question: "How do you distinguish a purely additive series from a multiplicative one?",
        options: ["By checking common ratios", "By checking common differences", "By checking both differences and ratios", "By guessing"],
        correct: 2
    },
    {
        id: 120,
        question: "How does understanding prime numbers help in solving number series?",
        options: ["Helps identify gaps", "Helps eliminate wrong patterns", "Helps recognize special sequences", "All of the above"],
        correct: 3
    },

    // --- BASIC NUMBER SERIES MCQs ---
    {
        id: 121,
        question: "Which of the following best describes a reasoning question where numbers are given and you are required to predict the next number?",
        options: ["Coding–Decoding", "Number Series", "Blood Relation", "Direction Sense"],
        correct: 1
    },
    {
        id: 122,
        question: "What will be the next number in the series? 2, 4, 6, 8, ?",
        options: ["9", "10", "11", "12"],
        correct: 1
    },
    {
        id: 123,
        question: "What number will come next in the following series? 1, 3, 5, 7, ?",
        options: ["8", "9", "10", "11"],
        correct: 1
    },
    {
        id: 124,
        question: "What is the next number in the series? 2, 15, 41, 80, ?",
        options: ["120", "130", "132", "135"],
        correct: 2
    },
    {
        id: 125,
        question: "How should you analyze a number series when no pattern is immediately visible?",
        options: ["Check common differences and ratios", "Guess the next number", "Skip the question", "Only check prime numbers"],
        correct: 0
    },
    {
        id: 126,
        question: "By observing the differences, what will be the next number in the series? 2, 15, 41, 80, ?",
        options: ["120", "130", "132", "140"],
        correct: 2
    },
    {
        id: 127,
        question: "What is the next number in the series? 8, 27, 112, ?",
        options: ["225", "243", "343", "448"],
        correct: 3
    },
    {
        id: 128,
        question: "How do differences between numbers help in solving number series questions?",
        options: ["They reveal hidden patterns", "They eliminate options", "They confirm randomness", "They confuse the solver"],
        correct: 0
    },
    {
        id: 129,
        question: "Which of the following patterns can commonly be used to form number series?",
        options: ["Squares and cubes", "Addition and subtraction", "Multiplication and division", "All of the above"],
        correct: 3
    },
    {
        id: 130,
        question: "Can you find the missing number in the following series? 4, 16, 36, ?",
        options: ["49", "56", "64", "72"],
        correct: 2
    },
    {
        id: 131,
        question: "Which series is formed by subtracting 1, 2, 3, 4, … from consecutive squares?",
        options: ["1, 2, 6, 12, 20", "3, 7, 13, 21, 31", "0, 2, 6, 12, 20", "1, 4, 9, 16, 25"],
        correct: 2
    },
    {
        id: 132,
        question: "What is the next number in the cube series? 8, 27, 64, 125, ?",
        options: ["144", "196", "216", "256"],
        correct: 2
    },
    {
        id: 133,
        question: "How should you approach a number series with large values like: 3287, 3321, 635, ?",
        options: ["Ignore the series", "Break numbers into parts", "Panic and skip", "Memorize answers"],
        correct: 1
    },
    {
        id: 134,
        question: "How can you determine whether a series is based on multiplication or addition?",
        options: ["Check differences only", "Check ratios only", "Check both differences and ratios", "Check prime numbers"],
        correct: 2
    },
    {
        id: 135,
        question: "What is the next number in the geometric progression starting with 5 and having a common ratio of 2? 5, 10, 20, ?",
        options: ["25", "30", "40", "45"],
        correct: 2
    },

];
export const highQuestions: Question[] = beginnerQuestions.map((q, i) => ({
    ...q,
    id: 100 + i + 1,
    question: `(High Level) ${q.question}`,
}));
