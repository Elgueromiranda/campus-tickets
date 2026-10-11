require "csv"
class Api::V1::TicketsController < ApplicationController
  EXPECTED_HEADERS = ["ticket_id", "zone", "category", "priority", "opened_on", "closed_on", "estimated_hours", "summary"].freeze
  ALLOWED_CONTENT_TYPES = ['text/csv'].freeze
  SANITIZER = Rails::HTML5::SafeListSanitizer.new
  MAX_ROWS = 10000
  CSV_INJ_VALIDATION = /\A[\u0000-\u001F\s]*[=+\-@]/
  TICKET_REGEX = /^T-\d{5}$/

  def initialize
    @csv_data = [] 
  end

  def index
    if params[:file].blank?
      params[:file] = ActionDispatch::Http::UploadedFile.new(
                      tempfile: File.new(Rails.root.join("db", "edge-cases.csv")),
                      filename: "campus-tickets.csv",
                      type: "text/csv")
    end

    return render_error("File too large", :payload_too_large) if params[:file].size >  5.megabytes

    unless ALLOWED_CONTENT_TYPES.include?(Marcel::MimeType.for(params[:file].tempfile, name: params[:file].original_filename))
      return render_error("Invalid file type.", :unsupported_media_type)
    end

    records = []
    row_count = 0
    invalid_row_count = 0
    priority = ["High", "Normal", "Low"]
    category = ["Access", "Technology", "Comfort"]
    zone = ["North", "Central", "South"]
    today = Date.new(2026, 4, 1)

    headers = CSV.open(params[:file].path, &:readline)

      unless headers == EXPECTED_HEADERS
        raise "Invalid or missing headers. Expected #{EXPECTED_HEADERS}, got #{csv.headers}"
      end

    CSV.foreach(params[:file].path, headers: true ,skip_blanks: true,skip_lines: /^(?:,\s*)+$/) do |row|
        row_count += 1
       
        if row_count <= MAX_ROWS
          next invalid_row_count += 1 unless row[0].match?(TICKET_REGEX)
          if row[6].nil?
            next invalid_row_count += 1 unless zone.include?(row[1])
            next invalid_row_count += 1 unless category.include?(row[2])
            next invalid_row_count += 1 unless priority.include?(row[3])
            begin
              opened_date = Date.parse(row[4])
              next invalid_row_count += 1 if opened_date > today
              close_date = row[5]&.to_date rescue nil
              if !close_date.nil? && opened_date > close_date
                next (invalid_row_count += 1) if opened_date > close_date
              end
            rescue ArgumentError
              invalid_row_count += 1
              next
            end
            next invalid_row_count += 1 if row[7].blank?
            next invalid_row_count += 1 if row[7].match?(CSV_INJ_VALIDATION)
            row[7] = SANITIZER.sanitize(row[7])
            if records.empty? || records.none? { |hash| hash["ticket_id"] == row[0] }
              records << row.to_h
            else
              invalid_row_count += 1
            end
          else
            next invalid_row_count += 1 unless row[6].match?(/\A-?\d+(\.\d)?\z/)
            hours = Float(row[6])
            next invalid_row_count += 1 if hours < 0 || hours > 80
            next invalid_row_count += 1 unless zone.include?(row[1])
            next invalid_row_count += 1 unless category.include?(row[2])
            next invalid_row_count += 1 unless priority.include?(row[3])
            begin
              opened_date = Date.parse(row[4])
              next invalid_row_count += 1 if opened_date > today
              close_date = row[5]&.to_date rescue nil
              if !close_date.nil? && opened_date > close_date
                next (invalid_row_count += 1) if opened_date > close_date
              end
            rescue ArgumentError
              invalid_row_count += 1
              next
            end
            next invalid_row_count += 1 if row[7].blank?
            next invalid_row_count += 1 if row[7].match?(CSV_INJ_VALIDATION)
            row[7] = SANITIZER.sanitize(row[7])
            if records.empty? || records.none? { |hash| hash["ticket_id"] == row[0] }
              records << row.to_h
            else
              invalid_row_count += 1
            end
          end


        else
         invalid_row_count += 1 
        end
    end
    records.each do |record|
        TicketStore.add(record)
    end
    render json: records  
  end

  def summary
        render json: @csv_data  
  end

  def show
    
  end

  def create
    data_file = params[:path]
    file_path = Rails.root.join("db", data_file)

    @csv_data = CSV.read(file_path, headers: true)

    unless @csv_data.headers == EXPECTED_HEADERS
    raise "Invalid or missing headers. Expected #{EXPECTED_HEADERS}, got #{@csv_data.headers}"
    end
  end

  def update
    
  end

  def destroy
    
  end

  private
   def render_error(message, status)
        render json: { error: message }, status: status
      end

  def invalid_csv
    render json: { error: "File is not a valid CSV" }, status: :unprocessable_entity
  end
end
