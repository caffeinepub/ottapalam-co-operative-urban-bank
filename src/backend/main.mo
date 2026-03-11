import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";

actor {
  // Types
  type Announcement = {
    title : Text;
    content : Text;
    date : Time.Time;
    isActive : Bool;
  };

  type NewsEvent = {
    title : Text;
    summary : Text;
    date : Time.Time;
    imageUrl : Text;
    category : Text;
  };

  type LoanType = {
    name : Text;
    minAmount : Nat;
    maxAmount : Nat;
    interestRate : Float;
    maxTenureMonths : Nat;
  };

  type Inquiry = {
    name : Text;
    email : Text;
    phone : Text;
    subject : Text;
    message : Text;
    submittedAt : Time.Time;
  };

  // Access control
  let adminMap = Map.empty<Principal, ()>();

  public shared ({ caller }) func initializeAdmin() : async () {
    if (adminMap.isEmpty()) {
      adminMap.add(caller, ());
    } else {
      Runtime.trap("Admin already initialized");
    };
  };

  public shared ({ caller }) func addAdmin(newAdmin : Principal) : async () {
    assertIsAdmin(caller);
    if (adminMap.containsKey(newAdmin)) {
      Runtime.trap("Admin already exists");
    };
    adminMap.add(newAdmin, ());
  };

  // Helper functions
  func assertIsAdmin(caller : Principal) {
    if (not adminMap.containsKey(caller)) {
      Runtime.trap("Unauthorized: caller is not admin");
    };
  };

  module Announcement {
    public func compareByDate(a : Announcement, b : Announcement) : Order.Order {
      Int.compare(a.date, b.date);
    };
  };

  module NewsEvent {
    public func compareByDate(a : NewsEvent, b : NewsEvent) : Order.Order {
      Int.compare(a.date, b.date);
    };
  };

  // Persistent data stores
  let announcements = List.empty<Announcement>();
  let newsEvents = List.empty<NewsEvent>();
  let loanTypes = List.empty<LoanType>();
  let inquiries = List.empty<Inquiry>();
  let statistics = Map.empty<Text, Nat>();

  // Public query functions
  public query ({ caller }) func getAnnouncements() : async [Announcement] {
    announcements.toArray();
  };

  public query ({ caller }) func getActiveAnnouncements() : async [Announcement] {
    announcements.filter(func(a) { a.isActive }).toArray();
  };

  public query ({ caller }) func getNewsEvents() : async [NewsEvent] {
    newsEvents.toArray();
  };

  public query ({ caller }) func getNewsByCategory(category : Text) : async [NewsEvent] {
    let filtered = newsEvents.filter(
      func(n) {
        n.category.contains(#text category);
      }
    );
    filtered.toArray();
  };

  public query ({ caller }) func getLoanTypes() : async [LoanType] {
    loanTypes.toArray();
  };

  public query ({ caller }) func getStatistics() : async [(Text, Nat)] {
    statistics.toArray();
  };

  // Admin update functions
  public shared ({ caller }) func addAnnouncement(title : Text, content : Text, isActive : Bool) : async () {
    assertIsAdmin(caller);
    let announcement : Announcement = {
      title;
      content;
      date = Time.now();
      isActive;
    };
    announcements.add(announcement);
  };

  public shared ({ caller }) func addNewsEvent(
    title : Text,
    summary : Text,
    imageUrl : Text,
    category : Text,
  ) : async () {
    assertIsAdmin(caller);
    let newsEvent : NewsEvent = {
      title;
      summary;
      date = Time.now();
      imageUrl;
      category;
    };
    newsEvents.add(newsEvent);
  };

  public shared ({ caller }) func addLoanType(
    name : Text,
    minAmount : Nat,
    maxAmount : Nat,
    interestRate : Float,
    maxTenureMonths : Nat,
  ) : async () {
    assertIsAdmin(caller);
    let loanType : LoanType = {
      name;
      minAmount;
      maxAmount;
      interestRate;
      maxTenureMonths;
    };
    loanTypes.add(loanType);
  };

  public shared ({ caller }) func updateStatistic(key : Text, value : Nat) : async () {
    assertIsAdmin(caller);
    statistics.add(key, value);
  };

  public shared ({ caller }) func deleteStat(statistic : Text) : async () {
    assertIsAdmin(caller);
    if (statistics.containsKey(statistic)) {
      statistics.remove(statistic);
    };
  };

  // Inquiry submission
  public shared ({ caller }) func submitInquiry(
    name : Text,
    email : Text,
    phone : Text,
    subject : Text,
    message : Text,
  ) : async () {
    let inquiry : Inquiry = {
      name;
      email;
      phone;
      subject;
      message;
      submittedAt = Time.now();
    };
    inquiries.add(inquiry);
  };

  public query ({ caller }) func getInquiries() : async [Inquiry] {
    inquiries.toArray();
  };
};
