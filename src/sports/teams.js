(() => {
const NFL = (typeof module !== 'undefined' && module.exports)
  ? require('./nfl-teams.js')
  : globalThis.NFLTeams;

function t(city, nickname, stadium) { return { city, nickname, stadium }; }

const NBA = [
  t('Atlanta', 'Hawks', 'State Farm Arena'),
  t('Boston', 'Celtics', 'TD Garden'),
  t('Brooklyn', 'Nets', 'Barclays Center'),
  t('Charlotte', 'Hornets', 'Spectrum Center'),
  t('Chicago', 'Bulls', 'United Center'),
  t('Cleveland', 'Cavaliers', 'Rocket Mortgage FieldHouse'),
  t('Dallas', 'Mavericks', 'American Airlines Center'),
  t('Denver', 'Nuggets', 'Ball Arena'),
  t('Detroit', 'Pistons', 'Little Caesars Arena'),
  t('Golden State', 'Warriors', 'Chase Center'),
  t('Houston', 'Rockets', 'Toyota Center'),
  t('Indiana', 'Pacers', 'Gainbridge Fieldhouse'),
  t('LA Clippers', 'Clippers', 'Intuit Dome'),
  t('LA Lakers', 'Lakers', 'Crypto.com Arena'),
  t('Memphis', 'Grizzlies', 'FedExForum'),
  t('Miami', 'Heat', 'Kaseya Center'),
  t('Milwaukee', 'Bucks', 'Fiserv Forum'),
  t('Minnesota', 'Timberwolves', 'Target Center'),
  t('New Orleans', 'Pelicans', 'Smoothie King Center'),
  t('New York', 'Knicks', 'Madison Square Garden'),
  t('Oklahoma City', 'Thunder', 'Paycom Center'),
  t('Orlando', 'Magic', 'Kia Center'),
  t('Philadelphia', '76ers', 'Wells Fargo Center'),
  t('Phoenix', 'Suns', 'Footprint Center'),
  t('Portland', 'Trail Blazers', 'Moda Center'),
  t('Sacramento', 'Kings', 'Golden 1 Center'),
  t('San Antonio', 'Spurs', 'Frost Bank Center'),
  t('Toronto', 'Raptors', 'Scotiabank Arena'),
  t('Utah', 'Jazz', 'Delta Center'),
  t('Washington', 'Wizards', 'Capital One Arena')
];

const NHL = [
  t('Anaheim', 'Ducks', 'Honda Center'),
  t('Boston', 'Bruins', 'TD Garden'),
  t('Buffalo', 'Sabres', 'KeyBank Center'),
  t('Calgary', 'Flames', 'Scotiabank Saddledome'),
  t('Carolina', 'Hurricanes', 'Lenovo Center'),
  t('Chicago', 'Blackhawks', 'United Center'),
  t('Colorado', 'Avalanche', 'Ball Arena'),
  t('Columbus', 'Blue Jackets', 'Nationwide Arena'),
  t('Dallas', 'Stars', 'American Airlines Center'),
  t('Detroit', 'Red Wings', 'Little Caesars Arena'),
  t('Edmonton', 'Oilers', 'Rogers Place'),
  t('Florida', 'Panthers', 'Amerant Bank Arena'),
  t('Los Angeles', 'Kings', 'Crypto.com Arena'),
  t('Minnesota', 'Wild', 'Xcel Energy Center'),
  t('Montreal', 'Canadiens', 'Bell Centre'),
  t('Nashville', 'Predators', 'Bridgestone Arena'),
  t('New Jersey', 'Devils', 'Prudential Center'),
  t("New York Islanders", 'Islanders', 'UBS Arena'),
  t('New York', 'Rangers', 'Madison Square Garden'),
  t('Ottawa', 'Senators', 'Canadian Tire Centre'),
  t('Philadelphia', 'Flyers', 'Wells Fargo Center'),
  t('Pittsburgh', 'Penguins', 'PPG Paints Arena'),
  t('San Jose', 'Sharks', 'SAP Center'),
  t('Seattle', 'Kraken', 'Climate Pledge Arena'),
  t('St. Louis', 'Blues', 'Enterprise Center'),
  t('Tampa Bay', 'Lightning', 'Amalie Arena'),
  t('Toronto', 'Maple Leafs', 'Scotiabank Arena'),
  t('Utah', 'Hockey Club', 'Delta Center'),
  t('Vancouver', 'Canucks', 'Rogers Arena'),
  t('Vegas', 'Golden Knights', 'T-Mobile Arena'),
  t('Washington', 'Capitals', 'Capital One Arena'),
  t('Winnipeg', 'Jets', 'Canada Life Centre')
];

const WNBA = [
  t('Atlanta', 'Dream', 'Gateway Center Arena'),
  t('Chicago', 'Sky', 'Wintrust Arena'),
  t('Connecticut', 'Sun', 'Mohegan Sun Arena'),
  t('Dallas', 'Wings', 'College Park Center'),
  t('Indiana', 'Fever', 'Gainbridge Fieldhouse'),
  t('Las Vegas', 'Aces', 'Michelob ULTRA Arena'),
  t('Los Angeles', 'Sparks', 'Crypto.com Arena'),
  t('Minnesota', 'Lynx', 'Target Center'),
  t('New York', 'Liberty', 'Barclays Center'),
  t('Phoenix', 'Mercury', 'Footprint Center'),
  t('Seattle', 'Storm', 'Climate Pledge Arena'),
  t('Washington', 'Mystics', 'Capital One Arena')
];

const MLB = [
  t('Arizona', 'Diamondbacks', 'Chase Field'),
  t('Atlanta', 'Braves', 'Truist Park'),
  t('Baltimore', 'Orioles', 'Oriole Park at Camden Yards'),
  t('Boston', 'Red Sox', 'Fenway Park'),
  t('Chicago Cubs', 'Cubs', 'Wrigley Field'),
  t('Chicago White Sox', 'White Sox', 'Rate Field'),
  t('Cincinnati', 'Reds', 'Great American Ball Park'),
  t('Cleveland', 'Guardians', 'Progressive Field'),
  t('Colorado', 'Rockies', 'Coors Field'),
  t('Detroit', 'Tigers', 'Comerica Park'),
  t('Houston', 'Astros', 'Minute Maid Park'),
  t('Kansas City', 'Royals', 'Kauffman Stadium'),
  t('Los Angeles Angels', 'Angels', 'Angel Stadium'),
  t('Los Angeles', 'Dodgers', 'Dodger Stadium'),
  t('Miami', 'Marlins', 'loanDepot park'),
  t('Milwaukee', 'Brewers', 'American Family Field'),
  t('Minnesota', 'Twins', 'Target Field'),
  t('New York Mets', 'Mets', 'Citi Field'),
  t('New York', 'Yankees', 'Yankee Stadium'),
  t('Oakland', 'Athletics', 'Sutter Health Park'),
  t('Philadelphia', 'Phillies', 'Citizens Bank Park'),
  t('Pittsburgh', 'Pirates', 'PNC Park'),
  t('San Diego', 'Padres', 'Petco Park'),
  t('San Francisco', 'Giants', 'Oracle Park'),
  t('Seattle', 'Mariners', 'T-Mobile Park'),
  t('St. Louis', 'Cardinals', 'Busch Stadium'),
  t('Tampa Bay', 'Rays', 'Steinbrenner Field'),
  t('Texas', 'Rangers', 'Globe Life Field'),
  t('Toronto', 'Blue Jays', 'Rogers Centre'),
  t('Washington', 'Nationals', 'Nationals Park')
];

const MLS = [
  t('Atlanta', 'United', 'Mercedes-Benz Stadium'),
  t('Austin', 'FC', 'Q2 Stadium'),
  t('Charlotte', 'FC', 'Bank of America Stadium'),
  t('Chicago', 'Fire', 'Soldier Field'),
  t('Cincinnati', 'FC', 'TQL Stadium'),
  t('Colorado', 'Rapids', "Dick's Sporting Goods Park"),
  t('Columbus', 'Crew', 'Lower.com Field'),
  t('D.C.', 'United', 'Audi Field'),
  t('Dallas', 'FC', 'Toyota Stadium'),
  t('Houston', 'Dynamo', 'Shell Energy Stadium'),
  t('Kansas City', 'Sporting KC', "Children's Mercy Park"),
  t('LA', 'Galaxy', 'Dignity Health Sports Park'),
  t('Los Angeles', 'FC', 'BMO Stadium'),
  t('Miami', 'Inter Miami', 'Chase Stadium'),
  t('Minnesota', 'United', 'Allianz Field'),
  t('Montreal', 'CF', 'Saputo Stadium'),
  t('Nashville', 'SC', 'Geodis Park'),
  t('New England', 'Revolution', 'Gillette Stadium'),
  t('New York City', 'FC', 'Yankee Stadium'),
  t('New York', 'Red Bulls', 'Sports Illustrated Stadium'),
  t('Orlando', 'City', 'Inter&Co Stadium'),
  t('Philadelphia', 'Union', 'Subaru Park'),
  t('Portland', 'Timbers', 'Providence Park'),
  t('Salt Lake', 'Real Salt Lake', 'America First Field'),
  t('San Diego', 'FC', 'Snapdragon Stadium'),
  t('San Jose', 'Earthquakes', 'PayPal Park'),
  t('Seattle', 'Sounders', 'Lumen Field'),
  t('St. Louis', 'City SC', 'CITYPARK'),
  t('Toronto', 'FC', 'BMO Field'),
  t('Vancouver', 'Whitecaps', 'BC Place')
];

const P4 = [
  // Power Four (2026). fb = football venue, bb = basketball arena.
  // Notre Dame: fb:null because it is an FBS independent, not ACC football.
  { city: 'Boston College', nick: 'Eagles', fb: 'Alumni Stadium', bb: 'Conte Forum', conf: 'ACC' },
  { city: 'Cal', nick: 'Golden Bears', fb: 'California Memorial Stadium', bb: 'Haas Pavilion', conf: 'ACC' },
  { city: 'Clemson', nick: 'Tigers', fb: 'Memorial Stadium', bb: 'Littlejohn Coliseum', conf: 'ACC' },
  { city: 'Duke', nick: 'Blue Devils', fb: 'Wallace Wade Stadium', bb: 'Cameron Indoor Stadium', conf: 'ACC' },
  { city: 'Florida State', nick: 'Seminoles', fb: 'Doak Campbell Stadium', bb: 'Donald L. Tucker Civic Center', conf: 'ACC' },
  { city: 'Georgia Tech', nick: 'Yellow Jackets', fb: 'Bobby Dodd Stadium', bb: 'McCamish Pavilion', conf: 'ACC' },
  { city: 'Louisville', nick: 'Cardinals', fb: 'L&N Federal Credit Union Stadium', bb: 'KFC Yum! Center', conf: 'ACC' },
  { city: 'Miami', nick: 'Hurricanes', fb: 'Hard Rock Stadium', bb: 'Watsco Center', conf: 'ACC' },
  { city: 'NC State', nick: 'Wolfpack', fb: 'Carter\u2013Finley Stadium', bb: 'PNC Arena', conf: 'ACC' },
  { city: 'North Carolina', nick: 'Tar Heels', fb: 'Kenan Memorial Stadium', bb: 'Dean E. Smith Center', conf: 'ACC' },
  { city: 'Notre Dame', nick: 'Fighting Irish', fb: null, bb: 'Purcell Pavilion', conf: 'ACC' },
  { city: 'Pittsburgh', nick: 'Panthers', fb: 'Acrisure Stadium', bb: 'Petersen Events Center', conf: 'ACC' },
  { city: 'SMU', nick: 'Mustangs', fb: 'Gerald J. Ford Stadium', bb: 'Moody Coliseum', conf: 'ACC' },
  { city: 'Stanford', nick: 'Cardinal', fb: 'Stanford Stadium', bb: 'Maples Pavilion', conf: 'ACC' },
  { city: 'Syracuse', nick: 'Orange', fb: 'JMA Wireless Dome', bb: 'JMA Wireless Dome', conf: 'ACC' },
  { city: 'Virginia', nick: 'Cavaliers', fb: 'Scott Stadium', bb: 'John Paul Jones Arena', conf: 'ACC' },
  { city: 'Virginia Tech', nick: 'Hokies', fb: 'Lane Stadium', bb: 'Cassell Coliseum', conf: 'ACC' },
  { city: 'Wake Forest', nick: 'Demon Deacons', fb: 'Allegacy Federal Credit Union Stadium', bb: 'Lawrence Joel Veterans Memorial Coliseum', conf: 'ACC' },

  { city: 'Illinois', nick: 'Fighting Illini', fb: 'Memorial Stadium (Champaign)', bb: 'State Farm Center', conf: 'Big Ten' },
  { city: 'Indiana', nick: 'Hoosiers', fb: 'Memorial Stadium (Bloomington)', bb: 'Simon Skjodt Assembly Hall', conf: 'Big Ten' },
  { city: 'Iowa', nick: 'Hawkeyes', fb: 'Kinnick Stadium', bb: 'Carver\u2013Hawkeye Arena', conf: 'Big Ten' },
  { city: 'Maryland', nick: 'Terrapins', fb: 'SECU Stadium', bb: 'Xfinity Center', conf: 'Big Ten' },
  { city: 'Michigan', nick: 'Wolverines', fb: 'Michigan Stadium', bb: 'Crisler Center', conf: 'Big Ten' },
  { city: 'Michigan State', nick: 'Spartans', fb: 'Spartan Stadium', bb: 'Breslin Center', conf: 'Big Ten' },
  { city: 'Minnesota', nick: 'Golden Gophers', fb: 'Huntington Bank Stadium', bb: 'Williams Arena', conf: 'Big Ten' },
  { city: 'Nebraska', nick: 'Cornhuskers', fb: 'Memorial Stadium (Lincoln)', bb: 'Pinnacle Bank Arena', conf: 'Big Ten' },
  { city: 'Northwestern', nick: 'Wildcats', fb: 'Ryan Field', bb: 'Welsh\u2013Ryan Arena', conf: 'Big Ten' },
  { city: 'Ohio State', nick: 'Buckeyes', fb: 'Ohio Stadium', bb: 'Value City Arena', conf: 'Big Ten' },
  { city: 'Oregon', nick: 'Ducks', fb: 'Autzen Stadium', bb: 'Matthew Knight Arena', conf: 'Big Ten' },
  { city: 'Penn State', nick: 'Nittany Lions', fb: 'Beaver Stadium', bb: 'Bryce Jordan Center', conf: 'Big Ten' },
  { city: 'Purdue', nick: 'Boilermakers', fb: 'Ross-Ade Stadium', bb: 'Mackey Arena', conf: 'Big Ten' },
  { city: 'Rutgers', nick: 'Scarlet Knights', fb: 'SHI Stadium', bb: 'Jersey Mike\u2019s Arena', conf: 'Big Ten' },
  { city: 'UCLA', nick: 'Bruins', fb: 'Rose Bowl', bb: 'Pauley Pavilion', conf: 'Big Ten' },
  { city: 'USC', nick: 'Trojans', fb: 'Los Angeles Memorial Coliseum', bb: 'Galen Center', conf: 'Big Ten' },
  { city: 'Washington', nick: 'Huskies', fb: 'Husky Stadium', bb: 'Alaska Airlines Arena', conf: 'Big Ten' },
  { city: 'Wisconsin', nick: 'Badgers', fb: 'Camp Randall Stadium', bb: 'Kohl Center', conf: 'Big Ten' },

  { city: 'Arizona', nick: 'Wildcats', fb: 'Arizona Stadium', bb: 'McKale Center', conf: 'Big 12' },
  { city: 'Arizona State', nick: 'Sun Devils', fb: 'Mountain America Stadium', bb: 'Desert Financial Arena', conf: 'Big 12' },
  { city: 'Baylor', nick: 'Bears', fb: 'McLane Stadium', bb: 'Foster Pavilion', conf: 'Big 12' },
  { city: 'BYU', nick: 'Cougars', fb: 'LaVell Edwards Stadium', bb: 'Marriott Center', conf: 'Big 12' },
  { city: 'Cincinnati', nick: 'Bearcats', fb: 'Nippert Stadium', bb: 'Fifth Third Arena', conf: 'Big 12' },
  { city: 'Colorado', nick: 'Buffaloes', fb: 'Folsom Field', bb: 'CU Events Center', conf: 'Big 12' },
  { city: 'Houston', nick: 'Cougars', fb: 'TDECU Stadium', bb: 'Fertitta Center', conf: 'Big 12' },
  { city: 'Iowa State', nick: 'Cyclones', fb: 'Jack Trice Stadium', bb: 'Hilton Coliseum', conf: 'Big 12' },
  { city: 'Kansas', nick: 'Jayhawks', fb: 'David Booth Kansas Memorial Stadium', bb: 'Allen Fieldhouse', conf: 'Big 12' },
  { city: 'Kansas State', nick: 'Wildcats', fb: 'Bill Snyder Family Stadium', bb: 'Bramlage Coliseum', conf: 'Big 12' },
  { city: 'Oklahoma State', nick: 'Cowboys', fb: 'Boone Pickens Stadium', bb: 'Gallagher-Iba Arena', conf: 'Big 12' },
  { city: 'TCU', nick: 'Horned Frogs', fb: 'Amon G. Carter Stadium', bb: 'Schollmaier Arena', conf: 'Big 12' },
  { city: 'Texas Tech', nick: 'Red Raiders', fb: 'Jones AT&T Stadium', bb: 'United Supermarkets Arena', conf: 'Big 12' },
  { city: 'UCF', nick: 'Knights', fb: 'FBC Mortgage Stadium', bb: 'Addition Financial Arena', conf: 'Big 12' },
  { city: 'Utah', nick: 'Utes', fb: 'Rice-Eccles Stadium', bb: 'Jon M. Huntsman Center', conf: 'Big 12' },
  { city: 'West Virginia', nick: 'Mountaineers', fb: 'Milan Puskar Stadium', bb: 'WVU Coliseum', conf: 'Big 12' },

  { city: 'Alabama', nick: 'Crimson Tide', fb: 'Bryant\u2013Denny Stadium', bb: 'Coleman Coliseum', conf: 'SEC' },
  { city: 'Arkansas', nick: 'Razorbacks', fb: 'Donald W. Reynolds Razorback Stadium', bb: 'Bud Walton Arena', conf: 'SEC' },
  { city: 'Auburn', nick: 'Tigers', fb: 'Jordan-Hare Stadium', bb: 'Neville Arena', conf: 'SEC' },
  { city: 'Florida', nick: 'Gators', fb: 'Ben Hill Griffin Stadium', bb: 'Stephen C. O\u2019Connell Center', conf: 'SEC' },
  { city: 'Georgia', nick: 'Bulldogs', fb: 'Sanford Stadium', bb: 'Stegeman Coliseum', conf: 'SEC' },
  { city: 'Kentucky', nick: 'Wildcats', fb: 'Kroger Field', bb: 'Rupp Arena', conf: 'SEC' },
  { city: 'LSU', nick: 'Tigers', fb: 'Tiger Stadium', bb: 'Pete Maravich Assembly Center', conf: 'SEC' },
  { city: 'Mississippi State', nick: 'Bulldogs', fb: 'Davis Wade Stadium', bb: 'Humphrey Coliseum', conf: 'SEC' },
  { city: 'Missouri', nick: 'Tigers', fb: 'Faurot Field', bb: 'Mizzou Arena', conf: 'SEC' },
  { city: 'Oklahoma', nick: 'Sooners', fb: 'Gaylord Family Oklahoma Memorial Stadium', bb: 'Lloyd Noble Center', conf: 'SEC' },
  { city: 'Ole Miss', nick: 'Rebels', fb: 'Vaught\u2013Hemingway Stadium', bb: 'SJB Pavilion', conf: 'SEC' },
  { city: 'South Carolina', nick: 'Gamecocks', fb: 'Williams-Brice Stadium', bb: 'Colonial Life Arena', conf: 'SEC' },
  { city: 'Tennessee', nick: 'Volunteers', fb: 'Neyland Stadium', bb: 'Food City Center', conf: 'SEC' },
  { city: 'Texas', nick: 'Longhorns', fb: 'Darrell K Royal\u2013Texas Memorial Stadium', bb: 'Moody Center', conf: 'SEC' },
  { city: 'Texas A&M', nick: 'Aggies', fb: 'Kyle Field', bb: 'Reed Arena', conf: 'SEC' },
  { city: 'Vanderbilt', nick: 'Commodores', fb: 'FirstBank Stadium', bb: 'Memorial Gymnasium', conf: 'SEC' }
];

const G6 = [
  // Group of Six (2026): the FBS mid-major set. fb = football venue, bb = basketball arena.
  // AAC — American
  { city: 'Army', nick: 'Black Knights', fb: 'Michie Stadium', bb: 'Christl Arena', conf: 'AAC' },
  { city: 'Charlotte', nick: '49ers', fb: 'Jerry Richardson Stadium', bb: 'Halton Arena', conf: 'AAC' },
  { city: 'East Carolina', nick: 'Pirates', fb: 'Dowdy\u2013Ficklen Stadium', bb: 'Minges Coliseum', conf: 'AAC' },
  { city: 'FAU', nick: 'Owls', fb: 'FAU Stadium', bb: 'Eleanor R. Baldwin Arena', conf: 'AAC' },
  { city: 'Memphis', nick: 'Tigers', fb: 'Simmons Bank Liberty Stadium', bb: 'FedExForum', conf: 'AAC' },
  { city: 'Navy', nick: 'Midshipmen', fb: 'Navy\u2013Marine Corps Memorial Stadium', bb: 'Alumni Hall', conf: 'AAC' },
  { city: 'North Texas', nick: 'Mean Green', fb: 'DATCU Stadium', bb: 'The Super Pit', conf: 'AAC' },
  { city: 'Rice', nick: 'Owls', fb: 'Rice Stadium', bb: 'Tudor Fieldhouse', conf: 'AAC' },
  { city: 'Temple', nick: 'Owls', fb: 'Lincoln Financial Field', bb: 'Liacouras Center', conf: 'AAC' },
  { city: 'Tulane', nick: 'Green Wave', fb: 'Yulman Stadium', bb: 'Devlin Fieldhouse', conf: 'AAC' },
  { city: 'Tulsa', nick: 'Golden Hurricane', fb: 'H.A. Chapman Stadium', bb: 'Donald W. Reynolds Center', conf: 'AAC' },
  { city: 'UAB', nick: 'Blazers', fb: 'Protective Stadium', bb: 'Bartow Arena', conf: 'AAC' },
  { city: 'USF', nick: 'Bulls', fb: 'Raymond James Stadium', bb: 'Yuengling Center', conf: 'AAC' },
  { city: 'UTSA', nick: 'Roadrunners', fb: 'Alamodome', bb: 'UTSA Convocation Center', conf: 'AAC' },
  // C-USA — Conference USA
  { city: 'Delaware', nick: 'Blue Hens', fb: 'Delaware Stadium', bb: 'Bob Carpenter Center', conf: 'C-USA' },
  { city: 'FIU', nick: 'Panthers', fb: 'FIU Stadium', bb: 'Ocean Bank Convocation Center', conf: 'C-USA' },
  { city: 'Jacksonville State', nick: 'Gamecocks', fb: 'AmFirst Stadium', bb: 'Pete Mathews Coliseum', conf: 'C-USA' },
  { city: 'Kennesaw State', nick: 'Owls', fb: 'Fifth Third Bank Stadium', bb: 'KSU Convocation Center', conf: 'C-USA' },
  { city: 'Liberty', nick: 'Flames', fb: 'Williams Stadium', bb: 'Liberty Arena', conf: 'C-USA' },
  { city: 'Middle Tennessee', nick: 'Blue Raiders', fb: 'Johnny \u201cRed\u201d Floyd Stadium', bb: 'Murphy Center', conf: 'C-USA' },
  { city: 'Missouri State', nick: 'Bears', fb: 'Robert W. Plaster Stadium', bb: 'Great Southern Bank Arena', conf: 'C-USA' },
  { city: 'New Mexico State', nick: 'Aggies', fb: 'Aggie Memorial Stadium', bb: 'Pan American Center', conf: 'C-USA' },
  { city: 'Sam Houston', nick: 'Bearkats', fb: 'Bowers Stadium', bb: 'Bernard G. Johnson Coliseum', conf: 'C-USA' },
  { city: 'Western Kentucky', nick: 'Hilltoppers', fb: 'Houchens Industries\u2013L.T. Smith Stadium', bb: 'E.A. Diddle Arena', conf: 'C-USA' },
  // MAC — Mid-American
  { city: 'Akron', nick: 'Zips', fb: 'InfoCision Stadium\u2013Summa Field', bb: 'James A. Rhodes Arena', conf: 'MAC' },
  { city: 'Ball State', nick: 'Cardinals', fb: 'Scheumann Stadium', bb: 'Worthen Arena', conf: 'MAC' },
  { city: 'Bowling Green', nick: 'Falcons', fb: 'Doyt Perry Stadium', bb: 'Stroh Center', conf: 'MAC' },
  { city: 'Buffalo', nick: 'Bulls', fb: 'UB Stadium', bb: 'Alumni Arena', conf: 'MAC' },
  { city: 'Central Michigan', nick: 'Chippewas', fb: 'Kelly/Shorts Stadium', bb: 'McGuirk Arena', conf: 'MAC' },
  { city: 'Eastern Michigan', nick: 'Eagles', fb: 'Rynearson Stadium', bb: 'George Gervin GameAbove Center', conf: 'MAC' },
  { city: 'Kent State', nick: 'Golden Flashes', fb: 'Dix Stadium', bb: 'M.A.C. Center', conf: 'MAC' },
  { city: 'Miami (OH)', nick: 'RedHawks', fb: 'Yager Stadium', bb: 'Millett Hall', conf: 'MAC' },
  { city: 'Ohio', nick: 'Bobcats', fb: 'Peden Stadium', bb: 'Convocation Center', conf: 'MAC' },
  { city: 'Sacramento State', nick: 'Hornets', fb: 'Hornet Stadium', bb: 'The Hornets Nest', conf: 'MAC' },
  { city: 'Toledo', nick: 'Rockets', fb: 'Glass Bowl', bb: 'Savage Arena', conf: 'MAC' },
  { city: 'UMass', nick: 'Minutemen', fb: 'Warren McGuirk Alumni Stadium', bb: 'Mullins Center', conf: 'MAC' },
  { city: 'Western Michigan', nick: 'Broncos', fb: 'Waldo Stadium', bb: 'University Arena', conf: 'MAC' },
  // Mountain West
  { city: 'Air Force', nick: 'Falcons', fb: 'Falcon Stadium', bb: 'Clune Arena', conf: 'Mountain West' },
  { city: 'Hawaii', nick: 'Rainbow Warriors', fb: 'Clarence T.C. Ching Athletics Complex', bb: 'Stan Sheriff Center', conf: 'Mountain West' },
  { city: 'Nevada', nick: 'Wolf Pack', fb: 'Mackay Stadium', bb: 'Lawlor Events Center', conf: 'Mountain West' },
  { city: 'New Mexico', nick: 'Lobos', fb: 'University Stadium', bb: 'The Pit', conf: 'Mountain West' },
  { city: 'San Jose State', nick: 'Spartans', fb: 'CEFCU Stadium', bb: 'Provident Credit Union Event Center', conf: 'Mountain West' },
  { city: 'UNLV', nick: 'Rebels', fb: 'Allegiant Stadium', bb: 'Thomas & Mack Center', conf: 'Mountain West' },
  { city: 'Wyoming', nick: 'Cowboys', fb: 'War Memorial Stadium', bb: 'Arena-Auditorium', conf: 'Mountain West' },
  { city: 'UTEP', nick: 'Miners', fb: 'Sun Bowl', bb: 'Don Haskins Center', conf: 'Mountain West' },
  { city: 'Northern Illinois', nick: 'Huskies', fb: 'Huskie Stadium', bb: 'NIU Convocation Center', conf: 'Mountain West' },
  { city: 'North Dakota State', nick: 'Bison', fb: 'Fargodome', bb: 'Scheels Center', conf: 'Mountain West' },
  // Pac-12 (rebuilt)
  { city: 'Boise State', nick: 'Broncos', fb: 'Albertsons Stadium', bb: 'ExtraMile Arena', conf: 'Pac-12' },
  { city: 'Colorado State', nick: 'Rams', fb: 'Canvas Stadium', bb: 'Moby Arena', conf: 'Pac-12' },
  { city: 'Fresno State', nick: 'Bulldogs', fb: 'Valley Children\u2019s Stadium', bb: 'Save Mart Center', conf: 'Pac-12' },
  { city: 'Oregon State', nick: 'Beavers', fb: 'Reser Stadium', bb: 'Gill Coliseum', conf: 'Pac-12' },
  { city: 'San Diego State', nick: 'Aztecs', fb: 'Snapdragon Stadium', bb: 'Viejas Arena', conf: 'Pac-12' },
  { city: 'Texas State', nick: 'Bobcats', fb: 'UFCU Stadium', bb: 'Strahan Arena', conf: 'Pac-12' },
  { city: 'Utah State', nick: 'Aggies', fb: 'Maverik Stadium', bb: 'Dee Glen Smith Spectrum', conf: 'Pac-12' },
  { city: 'Washington State', nick: 'Cougars', fb: 'Gesa Field at Martin Stadium', bb: 'Beasley Coliseum', conf: 'Pac-12' },
  // Sun Belt
  { city: 'Appalachian State', nick: 'Mountaineers', fb: 'Kidd Brewer Stadium', bb: 'Holmes Center', conf: 'Sun Belt' },
  { city: 'Arkansas State', nick: 'Red Wolves', fb: 'Centennial Bank Stadium', bb: 'First National Bank Arena', conf: 'Sun Belt' },
  { city: 'Coastal Carolina', nick: 'Chanticleers', fb: 'Brooks Stadium', bb: 'HTC Center', conf: 'Sun Belt' },
  { city: 'Georgia Southern', nick: 'Eagles', fb: 'Allen E. Paulson Stadium', bb: 'Hanner Fieldhouse', conf: 'Sun Belt' },
  { city: 'Georgia State', nick: 'Panthers', fb: 'Center Parc Stadium', bb: 'GSU Convocation Center', conf: 'Sun Belt' },
  { city: 'James Madison', nick: 'Dukes', fb: 'Bridgeforth Stadium', bb: 'Atlantic Union Bank Center', conf: 'Sun Belt' },
  { city: 'Louisiana', nick: 'Ragin\u2019 Cajuns', fb: 'Cajun Field', bb: 'Cajundome', conf: 'Sun Belt' },
  { city: 'Louisiana-Monroe', nick: 'Warhawks', fb: 'Malone Stadium', bb: 'Fant-Ewing Coliseum', conf: 'Sun Belt' },
  { city: 'Louisiana Tech', nick: 'Bulldogs', fb: 'Joe Aillet Stadium', bb: 'Thomas Assembly Center', conf: 'Sun Belt' },
  { city: 'Marshall', nick: 'Thundering Herd', fb: 'Joan C. Edwards Stadium', bb: 'Cam Henderson Center', conf: 'Sun Belt' },
  { city: 'Old Dominion', nick: 'Monarchs', fb: 'S.B. Ballard Stadium', bb: 'Chartway Arena', conf: 'Sun Belt' },
  { city: 'South Alabama', nick: 'Jaguars', fb: 'Hancock Whitney Stadium', bb: 'Mitchell Center', conf: 'Sun Belt' },
  { city: 'Southern Miss', nick: 'Golden Eagles', fb: 'M.M. Roberts Stadium', bb: 'Reed Green Coliseum', conf: 'Sun Belt' },
  { city: 'Troy', nick: 'Trojans', fb: 'Veterans Memorial Stadium', bb: 'Trojan Arena', conf: 'Sun Belt' }
];

const HOOPS = [
  // Basketball mid-majors: no FBS football, so CBB-only. Tagged by their hoops conference.
  // Pac-12 (basketball-only member, no football)
  { city: 'Gonzaga', nick: 'Bulldogs', bb: 'McCarthey Athletic Center', conf: 'Pac-12' },
  // WCC
  { city: 'Saint Mary\u2019s', nick: 'Gaels', bb: 'University Credit Union Pavilion', conf: 'WCC' },
  { city: 'San Francisco', nick: 'Dons', bb: 'War Memorial Gymnasium', conf: 'WCC' },
  { city: 'Santa Clara', nick: 'Broncos', bb: 'Leavey Center', conf: 'WCC' },
  { city: 'Loyola Marymount', nick: 'Lions', bb: 'Gersten Pavilion', conf: 'WCC' },
  { city: 'Pepperdine', nick: 'Waves', bb: 'Firestone Fieldhouse', conf: 'WCC' },
  // Atlantic 10
  { city: 'Dayton', nick: 'Flyers', bb: 'UD Arena', conf: 'A-10' },
  { city: 'VCU', nick: 'Rams', bb: 'Stuart C. Siegel Center', conf: 'A-10' },
  { city: 'Saint Louis', nick: 'Billikens', bb: 'Chaifetz Arena', conf: 'A-10' },
  { city: 'Rhode Island', nick: 'Rams', bb: 'Ryan Center', conf: 'A-10' },
  { city: 'Davidson', nick: 'Wildcats', bb: 'John M. Belk Arena', conf: 'A-10' },
  { city: 'St. Bonaventure', nick: 'Bonnies', bb: 'Reilly Center', conf: 'A-10' },
  { city: 'George Mason', nick: 'Patriots', bb: 'EagleBank Arena', conf: 'A-10' },
  { city: 'Loyola Chicago', nick: 'Ramblers', bb: 'Joseph J. Gentile Arena', conf: 'A-10' },
  // Missouri Valley
  { city: 'Drake', nick: 'Bulldogs', bb: 'Knapp Center', conf: 'MVC' },
  { city: 'Northern Iowa', nick: 'Panthers', bb: 'McLeod Center', conf: 'MVC' },
  { city: 'Bradley', nick: 'Braves', bb: 'Carver Arena', conf: 'MVC' },
  { city: 'Indiana State', nick: 'Sycamores', bb: 'Hulman Center', conf: 'MVC' },
  { city: 'Belmont', nick: 'Bruins', bb: 'Curb Event Center', conf: 'MVC' },
  { city: 'Murray State', nick: 'Racers', bb: 'CFSB Center', conf: 'MVC' },
  // Big West
  { city: 'UC Irvine', nick: 'Anteaters', bb: 'Bren Events Center', conf: 'Big West' },
  { city: 'UC Santa Barbara', nick: 'Gauchos', bb: 'The Thunderdome', conf: 'Big West' },
  { city: 'Long Beach State', nick: 'Beach', bb: 'Walter Pyramid', conf: 'Big West' },
  // CAA
  { city: 'Charleston', nick: 'Cougars', bb: 'TD Arena', conf: 'CAA' },
  { city: 'Hofstra', nick: 'Pride', bb: 'Mack Sports Complex', conf: 'CAA' },
  { city: 'UNC Wilmington', nick: 'Seahawks', bb: 'Trask Coliseum', conf: 'CAA' },
  { city: 'Towson', nick: 'Tigers', bb: 'SECU Arena', conf: 'CAA' },
  { city: 'Drexel', nick: 'Dragons', bb: 'Daskalakis Athletic Center', conf: 'CAA' },
  // AAC (basketball-only school)
  { city: 'Wichita State', nick: 'Shockers', bb: 'Charles Koch Arena', conf: 'AAC' },
  // Summit
  { city: 'Oral Roberts', nick: 'Golden Eagles', bb: 'Mabee Center', conf: 'Summit' },
  { city: 'South Dakota State', nick: 'Jackrabbits', bb: 'First Bank & Trust Arena', conf: 'Summit' },
  // WAC
  { city: 'Grand Canyon', nick: 'Antelopes', bb: 'Global Credit Union Arena', conf: 'WAC' },
  // Horizon
  { city: 'Oakland', nick: 'Golden Grizzlies', bb: 'OU Credit Union O\u2019rena', conf: 'Horizon' },
  // Big Sky
  { city: 'Montana', nick: 'Grizzlies', bb: 'Dahlberg Arena', conf: 'Big Sky' }
];

const CFB = [
  ...P4.filter((school) => school.fb)
    .map((school) => ({ city: school.city, nickname: school.nick, stadium: school.fb, conference: school.conf })),
  ...G6.map((school) => ({ city: school.city, nickname: school.nick, stadium: school.fb, conference: school.conf })),
  // Notre Dame is an FBS independent (not ACC football).
  { city: 'Notre Dame', nickname: 'Fighting Irish', stadium: 'Notre Dame Stadium', conference: 'Independent' }
];
const CBB = [
  ...P4.map((school) => ({ city: school.city, nickname: school.nick, stadium: school.bb, conference: school.conf })),
  ...G6.map((school) => ({ city: school.city, nickname: school.nick, stadium: school.bb, conference: school.conf })),
  ...HOOPS.map((school) => ({ city: school.city, nickname: school.nick, stadium: school.bb, conference: school.conf }))
];

const TEAMS = {
  NFL: NFL.TEAMS,
  NBA,
  NHL,
  WNBA,
  MLB,
  CFB,
  CBB,
  Soccer: MLS,
  MLS
};
const LEAGUES = ['NFL', 'NBA', 'NHL', 'WNBA', 'MLB', 'CFB', 'CBB', 'Soccer'];

const BY_SPORT_ALIAS = {};
for (const league of LEAGUES) {
  const map = new Map();
  for (const team of TEAMS[league]) {
    [[team.nickname, team], [team.city, team], [`${team.city} ${team.nickname}`, team]].forEach(([key, value]) => map.set(key.toLowerCase(), value));
  }
  BY_SPORT_ALIAS[league] = map;
}

function lookup(sportKey, input) {
  const map = BY_SPORT_ALIAS[sportKey];
  if (!map) return null;
  const key = String(input || '').trim().toLowerCase();
  if (!key) return null;
  return map.get(key) || null;
}

function stadiums(sportKey) {
  const list = TEAMS[sportKey];
  if (!list) return [];
  return [...new Set(list.map((team) => team.stadium))];
}

const Teams = { TEAMS, LEAGUES, lookup, stadiums };
if (typeof module !== 'undefined' && module.exports) module.exports = Teams;
if (typeof globalThis !== 'undefined') globalThis.SportsTeams = Teams;
})();
