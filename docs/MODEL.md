```mermaid
classDiagram
    class School{
        +String name
        +String code
    }
    class Route{
        +String name
        +String code
    }

    class RouteTime {
      <<enumeration>>
      AM
      PM
    }

    class RouteRun{
    }
    RouteRun *-- RouteTime : routeTime
    RouteRun <-- "*" Stop : stops
    Route <-- "0..2" RouteRun : runs

    class GeoLocation {
      +double latitude
      +double longitude
    }

    class Stop {
      +String address
    }

    Stop *-- GeoLocation : location

    class RouteOption {
      +String name
      +Money price
    }
    RouteOption --> "*" RouteRun : entitlements
    School --> "*" RouteOption : availableOptions
```