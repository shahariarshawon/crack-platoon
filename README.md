# WasteflowBD: Smart Waste Management System

## 1. Project Overview

This project manages the complete waste collection process:

```text
House → Manual Van → STS → Truck → Landfill
```

The local collection van is a **manual pedal-powered Bangladeshi van**. It does not use fuel.  
Fuel calculation will only be used for motorized trucks.

The system includes:

- AI waste type detection
- Manual waste type selection
- QR-verified house pickup
- Reward points for proper waste separation
- Complaint management
- GPS location and route guidance
- Manual van capacity and trip monitoring
- STS capacity monitoring
- Smart truck recommendation
- Waste amount verification
- City-wide analytics

---

## 2. User Roles

1. House Owner
2. Manual Van Driver
3. STS Manager
4. Landfill Manager
5. Area Head
6. Mayor / Admin
7. Truck Driver Trip Screen

---

# 3. House Owner Dashboard

The House Owner Dashboard will include:

- Scan waste using the camera
- Upload a waste image
- Detect waste type using AI
- Select waste type manually
- View waste separation instructions
- Request waste pickup
- View pickup status
- View van estimated arrival time
- Receive pickup notifications
- View reward points and daily streak
- View pickup history
- Submit and track complaints

## Waste Types

- Organic waste
- Recyclable waste
- Non-recyclable waste
- Mixed waste
- Unknown waste

## AI Waste Scanner

The AI scanner will show:

- Detected waste type
- Confidence score
- Separation instructions

The user can:

- Confirm the result
- Change the category
- Scan again
- Use the manual dropdown

The AI scan only provides guidance. Reward points will be added only after the van driver verifies the waste.

## Pickup Status

- Waiting for van
- Van assigned
- Van approaching
- Waste collected
- Delivered to STS
- Completed

---

# 4. QR-Verified House Pickup

Every registered house will have a unique QR code at the door.

Example:

```text
HOUSE-ID: HOU-1001
```

The van driver will scan the QR code after collecting the waste.

After confirmation, the system will:

- Complete the pickup request
- Notify the house owner
- Save collection time and location
- Save the driver and van information
- Update the van load
- Update reward points
- Add the pickup to history
- Update expected incoming waste at the STS

## QR Rules

- The house must have an active request
- The same request cannot be completed twice
- The driver must be near the house location
- The driver must enter the collected waste amount
- The driver must verify waste separation
- A cancelled request cannot be completed
- One house can receive the daily reward only once

QR fallback options:

- Manual House ID
- Short verification code
- Manager approval

---

# 5. Reward Point System

House owners will receive points for properly separated waste.

## Reward Conditions

Points will be added only when:

- The pickup request is active
- Waste is collected
- The house QR code is scanned
- The driver confirms proper separation
- The pickup is completed
- The daily reward has not already been given

## Example Point Rules

- Properly separated waste: `+10 points`
- 7-day streak: `+20 bonus points`
- 30-day streak: `+100 bonus points`
- Improperly separated waste: `0 points`

## Reward Status

- Not eligible
- Eligible
- Pending approval
- Approved
- Rewarded

Possible rewards:

- Honorarium
- Certificate
- City recognition

---

# 6. Complaint System

House owners can submit complaints about waste collection.

## Complaint Categories

- Van did not arrive
- Pickup was delayed
- Pickup was missed
- Waste was not fully collected
- QR was scanned but waste was not collected
- Wrong pickup confirmation
- Incorrect waste amount
- Incorrect separation status
- Reward point was not received
- Driver-related issue
- Other waste collection issue

## Complaint Status

- Submitted
- Under review
- Assigned
- In progress
- Resolved
- Rejected
- Reopened

---

# 7. Manual Van Driver Dashboard

The collection van is a **non-motorized pedal-powered van**.

The dashboard will show:

- Van ID
- Assigned area
- Assigned STS
- Current status
- Current load
- Maximum load capacity
- Remaining capacity
- Daily trip count
- Remaining trips
- Pending house requests
- Travel distance
- Estimated arrival time

## Van Status

- Idle
- Moving to house
- Collecting waste
- Returning to STS
- Waiting at STS
- Unavailable

## Pending Pickup Requests

The driver will only see requests from the assigned area.

Each request will show:

- House ID
- House location
- Request time
- Waiting time
- Waste type
- AI scan result
- Distance
- Suggested pickup order

## Driver Actions

The driver can:

- Select the next house
- View the suggested route
- Start navigation
- Collect waste
- Scan the house QR code
- Enter the collected waste amount
- Confirm the waste type
- Verify waste separation
- Complete the pickup
- Return to the assigned STS

## Manual Van Route Guidance

Because the van is manually operated, route guidance will prefer:

- Shorter routes
- Nearby pickup requests
- Roads suitable for manual vans
- Routes with easier access
- Routes that avoid unnecessary travel
- Returning to the assigned STS before overload

The van location will be collected from the driver’s phone GPS.

## Manual Van Capacity Rules

- The van cannot carry more than its maximum weight
- A full van cannot accept a new pickup
- The driver must return to the STS when full
- The system will show an overload warning
- No fuel usage will be calculated for the van

## Daily Trip Rule

Each van can complete a maximum of two trips per day.

The dashboard will show:

- Completed trips
- Current trip
- Remaining trips
- Trip limit warning

---

# 8. STS Manager Dashboard

The STS Manager will manage one assigned STS.

## STS Overview

- STS name and ID
- Total capacity
- Current stored waste
- Available capacity
- Fullness percentage
- Estimated time to become full
- Incoming manual vans
- Waiting vans
- Pending truck request
- Last truck collection time

## Manual Van Monitoring

For each van, the manager can see:

- Van ID
- Current status
- Current load
- Remaining capacity
- Daily trip count
- Current location
- Estimated arrival time
- Completed house pickups

## Van Waste Verification

When a van arrives, the STS Manager will:

1. Record arrival time
2. View driver-reported waste amount
3. Enter actual received waste amount
4. Calculate the difference
5. Flag unusual differences
6. Complete the van trip
7. Reset the van load
8. Update STS capacity

Example:

```text
Driver Reported: 420 kg
STS Received: 390 kg
Difference: 30 kg
Status: Flagged
```

## Truck Request

When the STS is near full, the manager can send a truck request.

The request will include:

- STS ID
- Current stored waste
- Requested collection amount
- Required truck capacity
- Request time
- Priority
- STS fullness percentage

## Truck Loading

When the truck arrives, the manager will:

- Record truck arrival
- Verify truck ID
- Enter loaded waste amount
- Record loading time
- Record departure time
- Update STS capacity

## Complaint Handling

The manager can:

- Review local complaints
- Check related pickup records
- Check driver and van information
- Assign a re-pickup
- Add a resolution note
- Resolve or reject a complaint

---

# 9. Landfill Manager Dashboard

The Landfill Manager will manage truck requests and landfill operations.

## STS Monitoring

For every STS:

- STS name
- Location
- Current fullness
- Stored waste
- Last collection time
- Pending request
- Request waiting time
- Estimated time to become full

## Truck Monitoring

For every truck:

- Truck ID
- Truck status
- Maximum capacity
- Current load
- Remaining capacity
- Current location
- Daily driving hours
- Remaining driving hours
- Current assignment
- Estimated truck fuel usage

## Truck Status

- Idle
- Moving to STS
- Loading
- Returning to landfill
- At landfill

## Smart Truck Recommendation

The system will recommend a truck using:

- Required capacity
- Available truck capacity
- Truck availability
- Remaining driving hours
- Maximum 8-hour driving limit
- Distance to the STS
- Estimated travel time
- Estimated truck fuel consumption

The final truck will be selected by the Landfill Manager.

## Truck Dispatch

The manager can:

- Review recommended trucks
- Compare eligible trucks
- Select the final truck
- Dispatch the truck
- Notify the STS Manager
- Activate the Truck Trip Screen

## Landfill Waste Verification

When the truck returns, the manager will:

1. Record entry time
2. View truck-reported waste amount
3. Enter actual received amount
4. Calculate the difference
5. Flag unusual differences
6. Complete the trip
7. Update driving hours
8. Set truck status to idle
9. Update landfill records

---

# 10. Truck Driver Trip Screen

The truck driver will receive a simple trip screen after assignment.

The screen will show:

- Assigned STS
- STS location
- Requested waste amount
- Truck capacity
- Suggested route
- Estimated travel time
- Driving hours used
- Remaining driving hours

Actions:

- Start trip
- Arrive at STS
- Start loading
- Complete loading
- Return to landfill
- Arrive at landfill
- Complete trip

---

# 11. Area Head Dashboard

The Area Head will monitor one area.

## Area Overview

- Total registered houses
- Active pickup requests
- Pending pickups
- Completed pickups
- Delayed pickups
- Active manual vans
- Idle vans
- Returning vans
- STS fullness
- Total waste collected today

## Manual Van Performance

- Pickups per van
- Daily trip count
- Load capacity utilization
- Total distance travelled
- Average pickup waiting time
- Average collection time
- Missed pickups
- Manual QR verification count
- Suspicious pickup count

No van fuel report will be included because the vans are pedal-powered.

## Complaint Monitoring

- New complaints
- Pending complaints
- Resolved complaints
- Average resolution time
- Frequently delayed locations
- Repeated complaint areas

## Reward Monitoring

- Participating houses
- Proper separation rate
- Daily reward receivers
- Highest reward points
- Longest streak
- Suspicious reward records

---

# 12. Mayor / Admin Dashboard

The Mayor or Admin will manage the complete system.

## City Overview

- Total houses
- Active pickup requests
- Total manual vans
- Active vans
- Total STSs
- Near-full STSs
- Total trucks
- Active truck trips
- Total waste collected today
- Total waste received at landfill
- Pending complaints
- Waste difference alerts

## Live City Map

The map will show:

- Pending house pickup areas
- STS locations
- STS capacity levels
- Landfill locations
- Manual van locations
- Truck locations
- Active collection routes
- Active truck routes

## System Management

The Admin can manage:

- Houses
- Areas
- Manual vans
- STSs
- Trucks
- Landfills
- User accounts
- Roles and permissions
- Van-to-STS assignments
- Truck-to-landfill assignments

## City Analytics

- Average pickup waiting time
- Area-wise pending requests
- QR-verified pickup rate
- Manual van load utilization
- Manual van trip completion rate
- Manual van travel distance
- STS capacity utilization
- Truck utilization
- Truck driving hours
- Truck fuel usage
- Complaint resolution rate
- Reward participation rate
- Waste separation rate
- Waste amount differences

## Reward Management

The Admin can:

- Set daily points
- Set streak bonuses
- Set reward thresholds
- Set honorarium amounts
- Approve rewards
- View rewarded households
- Review suspicious reward records

## Complaint Management

The Admin can view:

- All complaints
- Area-wise complaints
- Complaint categories
- Pending complaints
- Overdue complaints
- Average resolution time
- Repeated pickup failures

---

# 13. Common System Features

## Secure Login

The system will use role-based access. Each user will only see the data and actions allowed for that role.

## Real-Time Notifications

Notifications will be sent for:

- Pickup request received
- Van assigned
- Van approaching
- Waste collected
- QR pickup verified
- Reward point added
- Complaint status updated
- Manual van capacity warning
- Manual van trip limit warning
- STS near full
- Truck requested
- Truck assigned
- Truck approaching
- Waste amount difference
- Truck driving-hour warning

## Location and Map

Location features will be used for:

- House location
- STS location
- Landfill location
- Manual van location from the driver’s phone
- Truck location
- Route suggestion
- Estimated arrival time
- QR scan location verification
- Same-area pickup filtering

## Validation Rules

The system will prevent:

- An overloaded manual van
- A full van from accepting a new request
- A van from completing more than two trips per day
- A truck from carrying more than its capacity
- A truck driver from driving more than eight hours
- Duplicate QR pickup confirmation
- Duplicate daily reward points
- Invalid Van-to-STS assignment
- Invalid Truck-to-Landfill assignment

## Audit Log

The system will save:

- User ID
- Date and time
- Location
- Pickup ID
- Van ID
- STS ID
- Truck ID
- Waste amount
- Previous status
- New status

---

# 14. Main Database Entities

- User
- Role
- Area
- House
- HouseQRCode
- PickupRequest
- WasteScan
- ManualVan
- VanTrip
- VanPickup
- STS
- STSWasteEntry
- TruckRequest
- Truck
- TruckTrip
- Landfill
- LandfillWasteEntry
- RewardAccount
- RewardTransaction
- Complaint
- Notification
- AuditLog

---

# 15. Complete System Flow

```mermaid
flowchart TD
    A[House Owner Scans or Selects Waste Type] --> B[Pickup Request]
    B --> C[Manual Van Driver Receives Same-Area Request]
    C --> D[Driver Uses Short and Accessible Route]
    D --> E[Waste Collected]
    E --> F[Door QR Code Scanned]
    F --> G[Amount and Separation Verified]
    G --> H[Pickup Completed]

    H --> I[House Owner Notification]
    H --> J[Reward Points Updated]
    H --> K[Manual Van Load Updated]

    K --> L{Van Full or Collection Finished?}
    L -- No --> C
    L -- Yes --> M[Van Returns to Assigned STS]

    M --> N[STS Manager Verifies Waste]
    N --> O[STS Capacity Updated]
    N --> P{Waste Amount Difference?}
    P -- Yes --> Q[Create Difference Alert]
    P -- No --> R[Continue Process]

    O --> S{STS Near Full?}
    S -- No --> C
    S -- Yes --> T[STS Sends Truck Request]

    T --> U[Landfill Manager Reviews Request]
    U --> V[System Recommends Eligible Truck]
    V --> W[Manager Selects and Dispatches Truck]
    W --> X[Truck Goes to STS]
    X --> Y[Waste Loaded at STS]
    Y --> Z[Truck Returns to Landfill]
    Z --> AA[Landfill Verifies Waste]
    AA --> AB[Truck Becomes Idle]
    AA --> AC[Mayor Dashboard Updated]

    I --> AD{Any Pickup Problem?}
    AD -- Yes --> AE[House Owner Submits Complaint]
    AE --> AF[STS Manager or Area Head Reviews]
    AF --> AG[Complaint Resolved]
    AG --> AH[House Owner Receives Update]
```

---

# 16. Main Demo Flow

1. House owner scans waste using AI
2. System identifies the waste type
3. House owner submits a pickup request
4. Manual van driver receives the request
5. The system suggests a short and accessible route
6. Driver collects the waste
7. Driver scans the house QR code
8. Driver enters the waste amount
9. Driver verifies waste separation
10. House owner receives a notification
11. Reward points are added
12. Manual van load is updated
13. Van returns to the assigned STS
14. STS Manager verifies the waste amount
15. STS capacity is updated
16. STS sends a truck request when nearly full
17. The system recommends a suitable truck
18. Landfill Manager dispatches the truck
19. Truck collects waste from the STS
20. Landfill Manager verifies the final waste amount
21. Mayor Dashboard displays the complete operation
22. House owner can submit a complaint if any problem occurs

---

## Project Goal

The goal is to build a transparent and practical waste management system for Bangladesh where manual pedal-powered vans collect waste from houses, and every waste load is tracked from the house to the landfill.
