require "csv"
class Api::V1::TicketsController < ApplicationController
  EXPECTED_HEADERS = ["ticket_id", "zone", "category", "priority", "opened_on", "closed_on", "estimated_hours", "summary"].freeze
  ALLOWED_CONTENT_TYPES = ['text/csv'].freeze

  def initialize
    @csv_data = [] 
  end

  def index
    if params[:file].blank?
      params[:file] = ActionDispatch::Http::UploadedFile.new(
                      tempfile: File.new(Rails.root.join("db", "campus-tickets.csv")),
                      filename: "campus-tickets.csv",
                      type: "text/csv")
    end

    return render_error("File too large", :payload_too_large) if params[:file].size >  5.megabytes

    unless ALLOWED_CONTENT_TYPES.include?(Marcel::MimeType.for(params[:file].tempfile, name: params[:file].original_filename))
      return render_error("Invalid file type.", :unsupported_media_type)
    end

    row_count = 0
    MAX_ROWS = 1000

    CSV.open(params[:file].path, headers: true) do |csv|
     
      unless csv.headers == EXPECTED_HEADERS
        raise "Invalid or missing headers. Expected #{EXPECTED_HEADERS}, got #{csv.headers}"
      end

      csv.each do |row|
        row_count += 1
        
        if row_count <= MAX_ROWS

        end

      end
    end
    render json: @csv_data  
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
