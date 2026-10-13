require "csv"
class Api::V1::TicketsController < ApplicationController
  VERSION = "V1"
  EXPECTED_HEADERS = ["ticket_id", "zone", "category", "priority", "opened_on", "closed_on", "estimated_hours", "summary"].freeze
  ALLOWED_CONTENT_TYPES = ['text/csv'].freeze
  SANITIZER = Rails::HTML5::SafeListSanitizer.new
  MAX_ROWS = 10000
  CSV_INJ_VALIDATION = /\A[\u0000-\u001F\s]*[=+\-@]/
  TICKET_REGEX = /^T-\d{5}$/
  PRIORITY = ["High", "Normal", "Low"]
  CATEGORY = ["Access", "Technology", "Comfort"]
  ZONES = ["North", "Central", "South"]
  VALID_STATUSES = ["open" , "closed"]
  VALID_SORTS = ["hours-desc"]

  def initialize
    @csv_data = [] 
  end

  def create
    if request.content_type.to_s.include?("application/json")
      validated_params = params.permit(:ticket_id, :zone, :category, :priority,
                        :opened_on, :closed_on, :estimated_hours, :summary)

      if validated_params[:ticket_id].present?
        row = [
          validated_params[:ticket_id], validated_params[:zone], validated_params[:category], validated_params[:priority],
          validated_params[:opened_on], validated_params[:closed_on], validated_params[:estimated_hours], validated_params[:summary]
        ]

        tmp = Tempfile.new(["ticket", ".csv"])
        tmp.write(EXPECTED_HEADERS.to_csv)
        tmp.write(row.to_csv)
        tmp.rewind      
        params[:file] = ActionDispatch::Http::UploadedFile.new(
          tempfile: tmp, filename: "ticket.csv", type: "text/csv"
        )
      end
    end

    if params[:file].blank?
      # Only seed from CSV if the store is empty to prevent duplicate accumulation!
      if TicketStore.all.empty?
        csv_path = Rails.root.join("db", "campus-tickets.csv")
        tmp = Tempfile.new(["campus-tickets", ".csv"])
        tmp.write(File.read(csv_path))
        tmp.rewind

        params[:file] = ActionDispatch::Http::UploadedFile.new(
          tempfile: tmp,
          filename: "campus-tickets.csv",
          type: "text/csv"
        )
      else
        return head :no_content
      end
    end

    return render_error("File too large", :payload_too_large) if params[:file].size > 5.megabytes

    unless ALLOWED_CONTENT_TYPES.include?(Marcel::MimeType.for(params[:file].tempfile, name: params[:file].original_filename))
      return render_error("Invalid file type.", :unsupported_media_type)
    end

    records = []
    errors = []
    row_count = 0
    today = Date.new(2026, 4, 1)

    begin
      headers = CSV.open(params[:file].path, &:readline)
    rescue => e
      headers = []
    end

    unless headers == EXPECTED_HEADERS
      errors << { ticket_id: nil, reason: "Invalid or missing headers. Expected #{EXPECTED_HEADERS}, got #{headers}" }
    end

    if errors.any?
      return render json: { errors: errors }, status: :bad_request
    end

    CSV.foreach(params[:file].path, headers: true, skip_blanks: true, skip_lines: /^(?:,\s*)+$/) do |row|
      row_count += 1
      
      if row_count <= MAX_ROWS
        unless row[0].match?(TICKET_REGEX)
          errors << { ticket_id: row[0], reason: "Invalid ticket ID format" }
          next
        end

        if row[6].nil?
          unless ZONES.include?(row[1])
            errors << { ticket_id: row[0], reason: "Invalid ZONES: #{row[1]}" }
            next
          end
          unless CATEGORY.include?(row[2])
            errors << { ticket_id: row[0], reason: "Invalid CATEGORY: #{row[2]}" }
            next
          end
          unless PRIORITY.include?(row[3])
            errors << { ticket_id: row[0], reason: "Invalid PRIORITY: #{row[3]}" }
            next
          end
          begin
            opened_date = Date.parse(row[4])
            if opened_date > today
              errors << { ticket_id: row[0], reason: "Opened date cannot be in the future" }
              next
            end
            close_date = row[5]&.to_date rescue nil
            if !close_date.nil? && opened_date > close_date
              errors << { ticket_id: row[0], reason: "Opened date cannot be after close date" }
              next
            end
          rescue ArgumentError
            errors << { ticket_id: row[0], reason: "Invalid date format" }
            next
          end

          if row[7].blank?
            errors << { ticket_id: row[0], reason: "Description cannot be blank" }
            next
          end
          if row[7].match?(CSV_INJ_VALIDATION)
            errors << { ticket_id: row[0], reason: "Potential CSV injection detected" }
            next
          end
          row[7] = SANITIZER.sanitize(row[7])

          if records.empty? || records.none? { |hash| hash["ticket_id"] == row[0] }
            records << row.to_h
          else
            errors << { ticket_id: row[0], reason: "Duplicate ticket_id: #{row[0]}" }
          end
        else
          unless row[6].match?(/\A-?\d+(\.\d)?\z/)
            errors << { ticket_id: row[0], reason: "Invalid hours format" }
            next
          end
          hours = Float(row[6])
          if hours < 0 || hours > 80
            errors << { ticket_id: row[0], reason: "Hours out of range (0-80)" }
            next
          end
          unless ZONES.include?(row[1])
            errors << { ticket_id: row[0], reason: "Invalid ZONES: #{row[1]}" }
            next
          end
          unless CATEGORY.include?(row[2])
            errors << { ticket_id: row[0], reason: "Invalid CATEGORY: #{row[2]}" }
            next
          end
          unless PRIORITY.include?(row[3])
            errors << { ticket_id: row[0], reason: "Invalid PRIORITY: #{row[3]}" }
            next
          end
          begin
            opened_date = Date.parse(row[4])
            if opened_date > today
              errors << { ticket_id: row[0], reason: "Opened date cannot be in the future" }
              next
            end
            close_date = row[5]&.to_date rescue nil
            if !close_date.nil? && opened_date > close_date
              errors << { ticket_id: row[0], reason: "Opened date cannot be after close date" }
              next
            end
          rescue ArgumentError
            errors << { ticket_id: row[0], reason: "Invalid date format" }
            next
          end
          
          if row[7].blank?
            errors << { ticket_id: row[0], reason: "Description cannot be blank" }
            next
          end
          if row[7].match?(CSV_INJ_VALIDATION)
            errors << { ticket_id: row[0], reason: "Potential CSV injection detected" }
            next
          end
          row[7] = SANITIZER.sanitize(row[7])
          
          if records.empty? || records.none? { |hash| hash["ticket_id"] == row[0] }
            records << row.to_h
          else
            errors << { ticket_id: row[0], reason: "Duplicate ticket_id: #{row[0]}" }
          end
        end
      else
        errors << { ticket_id: row[0], reason: "Exceeded maximum allowed rows (#{MAX_ROWS})" }
      end
    end

    if errors.any?
      has_duplicate = errors.any? { |e| e[:reason].include?("Duplicate") }
      status_code = has_duplicate ? :conflict : :bad_request
      return render json: { errors: errors }, status: status_code
    end

    records.each do |record|
      TicketStore.add(record)
    end

    TicketStore.accepted = row_count - errors.length
    TicketStore.refused = errors.length

    if records.any?
      # If a single ticket was created, set Location to the specific resource URL.
      if records.length == 1
        response.set_header("Location", "/api/tickets/#{records.first['ticket_id']}")
      else
        # Multiple records: point to the collection
        response.set_header("Location", "/api/tickets")
      end

      render json: { tickets: records.map { |r| r.merge("url" => "/api/tickets/#{r['ticket_id']}") } }, status: :created
    end
  end

  def summary
    tickets = TicketStore.all.dup

    zone   = params[:zone]
    status = params[:status]

    if zone.present? && !ZONES.include?(zone)
      return render json: { error: "Unknown zone" }, status: :bad_request
    end

    if status.present? && !VALID_STATUSES.include?(status)
      return render json: { error: "Unknown status" }, status: :bad_request
    end

    tickets = tickets.select { |t| t["zone"] == zone } if zone.present?

    if status.present?
      case status
      when "open"   then tickets = tickets.select { |t| t["closed_on"].blank? }
      when "closed" then tickets = tickets.select { |t| t["closed_on"].present? }
      end
    end

    if params[:search].present?
      query = params[:search].strip
      pattern = Regexp.new(Regexp.escape(query), Regexp::IGNORECASE)
      tickets = tickets.select { |t| "#{t["ticket_id"]} #{t["summary"].to_s}".match?(pattern) }
    end

    overdue_cutoff = Date.parse("2026-04-01") - 14

    metrics = build_metrics(tickets, overdue_cutoff)

    by_zone = ["North", "Central", "South"].each_with_object({}) do |z, hash|
      zone_tickets = tickets.select { |t| t["zone"] == z }
      hash[z] = build_metrics(zone_tickets, overdue_cutoff)
    end

    filters = params.permit(:zone, :status).to_h.symbolize_keys.compact_blank

    render json: {
      asOf: overdue_cutoff.to_s,
      filters: filters,
      metrics: metrics,
      byZone: by_zone
    }
  end

  def build_metrics(zone_tickets, overdue_cutoff)
    matching     = zone_tickets.length
    open_tickets = zone_tickets.select { |t| t["closed_on"].blank? }

    overdue_tickets = open_tickets.select { |t| t["opened_on"].to_date <= overdue_cutoff }

    open_tickets_w_hours = open_tickets.reject { |t| t["estimated_hours"].nil? }
    estimated_hours = open_tickets_w_hours.sum { |t| t["estimated_hours"].to_f }
    estimated_count = open_tickets_w_hours.length

    {
      matching: matching,
      open_tickets: open_tickets.length,
      overdue_tickets: overdue_tickets.length,
      estimated_hours: estimated_hours,
      summary: "#{estimated_count} of #{open_tickets.length} open tickets estimated; #{open_tickets.length - estimated_count} unknown."
    }
  end

  def index
    tickets = TicketStore.all.dup

    zone = params[:zone]
    status = params[:status]
    sort = params[:sort]
    page = params[:page]

    if zone.present? && !ZONES.include?(zone)
      return render json: { error: "Unknown zone" }, status: :bad_request
    end

    if status.present? && !VALID_STATUSES.include?(status)
      return render json: { error: "Unknown status" }, status: :bad_request
    end

    if sort.present? && !VALID_SORTS.include?(sort)
      return render json: { error: "Unknown sort" }, status: :bad_request
    end

    if page.present?
      unless page.to_s.match?(/\A[1-9]\d*\z/)
        return render json: { error: "Page must be a whole number greater than or equal to 1" }, status: :bad_request
      end
    end

    tickets = tickets.select { |t| t["zone"] == zone } if zone.present?

    if status.present?
      case status
      when "open"
        tickets = tickets.select { |t| t["closed_on"].blank? }
      when "closed"
        tickets = tickets.select { |t| !t["closed_on"].blank? }
      end
    end

    if params[:search].present?
      query = params[:search].to_s.strip
      pattern = Regexp.new(Regexp.escape(query), Regexp::IGNORECASE)

      tickets = tickets.select do |t|
        searchable_text = "#{t["ticket_id"]} #{t[:summary] || t["summary"] || ""}"
        searchable_text.match?(pattern)
      end
    end
    matching_count = tickets.size

    page = params[:page].present? ? params[:page].to_i : 1
    total_pages = matching_count > 0 ? (matching_count.to_f / 50).ceil : 1

    if sort == "hours-desc"
      tickets = tickets.sort_by { |t| -(t["estimated_hours"] || 0).to_f }
    else
      tickets = tickets.sort_by { |t| (t["opened_on"] || "").to_s }
    end

    render json: {
      items: tickets,
      page: page,
      pageSize: 50,
      matchingCount: matching_count,
      totalPages: total_pages
    }, status: :ok
  end

  def show
    ticket_id = params[:id]

    unless ticket_id.match?(/\AT-\d{5}\z/)
      render json: { error: "Invalid ticket ID format" }, status: :bad_request
      return
    end

    ticket = TicketStore.find(ticket_id)

    if ticket
      render json: ticket, status: :ok
    else
      render json: { error: "Ticket not found" }, status: :not_found
    end
  end

  def update
    ticket_id = params[:id]

    unless ticket_id.match?(/\AT-\d{5}\z/)
      return render json: { error: "Invalid ticket ID format" }, status: :bad_request
    end
    ticket = TicketStore.find(ticket_id)

    unless ticket
      return render json: { error: "Ticket not found" }, status: :not_found
    end

    ticket_params = params.require(:ticket).permit(:closed_on, :estimated_hours)

    if ticket_params.key?(:estimated_hours)
      unless ticket_params[:estimated_hours].match?(/\A-?\d+(\.\d)?\z/)
        return render json: { error: "Invalid hours format" }, status: :bad_request
      end

      hours = Float(ticket_params[:estimated_hours]) rescue nil
      if hours.nil? || hours < 0 || hours > 80
        return render json: { error: "Hours out of range (0-80)" }, status: :bad_request
      end
    end

    if ticket_params.key?(:closed_on)
      if ticket_params[:closed_on].present?
        begin
          close_date  = Date.parse(ticket_params[:closed_on].to_s)
          opened_date = Date.parse(ticket["opened_on"].to_s)

          if opened_date > close_date
            return render json: { error: "Opened date cannot be after close date" }, status: :bad_request
          end
        rescue ArgumentError, TypeError
          return render json: { error: "Invalid closed_on date format" }, status: :bad_request
        end
      end
    end

    TicketStore.update(ticket, ticket_params)
    render json: ticket, status: :ok
  end

  def destroy
    ticket_id = params[:id] 
    ticket = TicketStore.find(ticket_id)

    if ticket
      TicketStore.destroy(ticket_id)
      head :no_content
    else
      head :not_found
    end
  end

  def health_check
    render json: {
      status: "ok",
      version: VERSION,
      acceptedCount: TicketStore.accepted,
      rejectedCount: TicketStore.refused
    }, status: :ok
  end

  private

  def render_error(message, status)
    render json: { error: message }, status: status
  end

  def invalid_csv
    render json: { error: "File is not a valid CSV" }, status: :unprocessable_entity
  end
end