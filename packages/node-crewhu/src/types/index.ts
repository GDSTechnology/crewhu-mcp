/**
 * Crewhu API types.
 *
 * Reconstructed by GDS from the type declarations (dist/index.d.ts) shipped in
 * @wyre-technology/node-crewhu 2.0.0: the published source map omits type-only
 * files. Content is unchanged; only `export` keywords were added.
 */

/** Survey rating values: "5" Positive, "0" Neutral, "-5" Negative */
export type SurveyRating = '5' | '0' | '-5' | number;
export interface SurveyCustomerData {
    ID?: string;
    name?: string;
    contact_name?: string;
    email?: string;
    phone?: string;
    [key: string]: unknown;
}
export interface Survey {
    /** Unique ID for this survey */
    _id: string;
    /** Tags selected by the customer who answered the survey */
    surveyTagsCustomer?: string[];
    /** Tags selected by a manager who reviewed the survey */
    surveyTagsCompany?: string[];
    /** The feedback provided by the customer */
    comment?: string;
    /** Date/time the survey was answered */
    closed?: string;
    /** Type of survey: typResolved, typReply, typSignature */
    survey_type_code?: string;
    /** Ticket number */
    ticket_num?: string;
    /** Customer data (ID, name, contact name, email, phone) */
    customer_data?: SurveyCustomerData;
    /** Users that were selected by the customer */
    employees?: string[];
    /** Survey rating: "5" Positive, "0" Neutral, "-5" Negative */
    rating?: SurveyRating;
    /** Custom rating label, e.g. POSITIVE, NEUTRAL, NEGATIVE */
    rating_label?: string;
    /** Has this survey been reviewed by a manager? */
    reviewed?: boolean;
    /** IP address that answered the survey */
    ip_address?: string;
    /** Date/time the customer first opened the survey */
    _created_at?: string;
    /** Date/time this survey was last modified */
    _updated_at?: string;
    /** The ticket summary/subject */
    summary?: string;
    /** Is this survey inactive or deleted? */
    inactive?: boolean;
}
export interface User {
    /** Unique ID for this employee/user */
    _id: string;
    /** Employee ID from the ticket system */
    employee_id?: string;
    firstname?: string;
    lastname?: string;
    hiredate?: string;
    /** URL for the employee/user picture */
    picture?: string;
    location?: string;
    department?: string;
    position?: string;
    managed_locations?: string[];
    managed_departments?: string[];
    _updated_at?: string;
    inactive?: boolean;
}
export interface Badge {
    _id: string;
    name?: string;
    description?: string;
    imageClass?: string;
    imageFile?: string;
    _updated_at?: string;
    inactive?: boolean;
}
export interface BadgeHistory {
    _id: string;
    /** Badge ID */
    badge?: string;
    badge_level?: number;
    message?: string;
    /** User ID of the giver */
    fromUser?: string;
    /** User IDs of the recipients */
    toUsers?: string[];
    /** Survey ID this badge relates to */
    survey?: string;
    dateGiven?: string;
    badgePoints?: number;
    dateCancelled?: string;
    /** User ID who cancelled */
    userCancelled?: string;
    messCancelled?: string;
    _updated_at?: string;
}
export interface Prize {
    _id: string;
    description?: string;
    prizeURL?: string;
    points?: number;
    taxable?: boolean;
    image?: string;
    _updated_at?: string;
    inactive?: boolean;
}
export interface PrizeHistory {
    _id: string;
    /** Prize ID */
    prize?: string;
    /** User ID who redeemed */
    user?: string;
    date_redeem?: string;
    date_cancel?: string;
    points?: number;
    quantity?: number;
    status?: string;
    _updated_at?: string;
}
export interface DateFilter {
    /** Greater than date (ISO string) */
    $gt?: string;
    /** Greater than or equal date (ISO string) */
    $gte?: string;
    /** Less than date (ISO string) */
    $lt?: string;
    /** Less than or equal date (ISO string) */
    $lte?: string;
}
export interface BaseListParams {
    /** Pagination step, 1-based (default: 1) */
    step?: number;
    /** Items per page (default: 20, documented max: 100) */
    limit?: number;
    /** Filter by update timestamp */
    _updated_at?: DateFilter;
    /** true = only inactive, false = only active, undefined = both */
    inactive?: boolean;
    /**
     * Escape hatch: extra fields merged verbatim into the `query` JSON object
     * for filters this SDK doesn't model explicitly.
     */
    extraQuery?: Record<string, unknown>;
}
export interface SurveyListParams extends BaseListParams {
    /** Exact rating match: "5" Positive, "0" Neutral, "-5" Negative */
    rating?: SurveyRating;
    /** Filter by manager-reviewed flag */
    reviewed?: boolean;
    /** Filter by ticket number */
    ticket_num?: string;
}
export type UserListParams = BaseListParams;
export type BadgeListParams = BaseListParams;
export interface BadgeHistoryListParams extends BaseListParams {
    /** Filter by recipient user ID */
    toUser?: string;
    /** Filter by badge ID */
    badge?: string;
}
export type PrizeListParams = BaseListParams;
export interface PrizeHistoryListParams extends BaseListParams {
    /** Filter by redeeming user ID */
    user?: string;
    /** Filter by prize ID */
    prize?: string;
    /** Filter by redemption status */
    status?: string;
}
export interface ContestUpdateData extends Record<string, unknown> {
    /** Contest/badge ID to update */
    id: string;
    /** New target value for the contest */
    target?: number;
    /** Contest name */
    name?: string;
    /** Contest description */
    description?: string;
}
export interface Contest {
    _id?: string;
    name?: string;
    description?: string;
    target?: number;
    current?: number;
    start_date?: string;
    end_date?: string;
    active?: boolean;
    _updated_at?: string;
}

